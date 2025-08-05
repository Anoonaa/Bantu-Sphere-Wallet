import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { getUserWallet, updateWalletBalance, createTransaction } from "@/lib/database";

export async function POST(request: NextRequest) {
  try {
    const cookies = cookie.parse(request.headers.get("cookie") || "");
    const authToken = cookies["auth-token"];

    if (!authToken) {
      return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    }

    // Parse user data from auth cookie
    const userData = JSON.parse(authToken);
    if (!userData || !userData.id) {
      return NextResponse.json({ message: "Invalid authentication" }, { status: 401 });
    }

    const body = await request.json();
    const { amount, description } = body;

    if (!amount || amount <= 0) {
      return NextResponse.json({ message: "Invalid amount" }, { status: 400 });
    }

    // Get user's wallet
    const wallet = await getUserWallet(userData.id);
    if (!wallet) {
      return NextResponse.json({ message: "Wallet not found" }, { status: 404 });
    }

    // Create transaction record
    const transaction = await createTransaction(userData.id, {
      recipient_email: userData.email,
      amount: amount,
      type: 'deposit',
      status: 'completed',
      description: description || `Wallet deposit of $${amount}`
    });

    // Update wallet balance
    const newBalance = wallet.balance + amount;
    await updateWalletBalance(wallet.id, newBalance);

    return NextResponse.json({
      success: true,
      transaction,
      newBalance: newBalance,
      formattedBalance: newBalance.toFixed(2),
    });
  } catch (error) {
    console.error('Add funds error:', error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
