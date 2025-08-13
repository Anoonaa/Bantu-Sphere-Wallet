import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { getUserWallet, updateWalletBalance, createTransaction } from "@/lib/database";
import { isDemoAccount } from "@/lib/demo-utils";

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

    // Get user's wallet - our updated function handles demo accounts
    const wallet = await getUserWallet(userData.id);
    if (!wallet) {
      return NextResponse.json({ message: "Wallet not found" }, { status: 404 });
    }

    // Calculate new balance
    const newBalance = wallet.balance + amount;

    // Update wallet balance - our updated function handles demo accounts
    const updatedWallet = await updateWalletBalance(wallet.id, newBalance, userData.id);

    // Create transaction record - our updated function handles demo accounts
    const transaction = await createTransaction(userData.id, {
      recipient_email: userData.email,
      amount: amount,
      wallet_id: wallet.id,
      type: 'deposit',
      status: 'completed',
      description: description || `Wallet deposit of $${amount}`
    });

    return NextResponse.json({
      success: true,
      transaction,
      newBalance: updatedWallet.balance,
      formattedBalance: updatedWallet.balance.toFixed(2),
    });
  } catch (error) {
    console.error('Add funds error:', error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
