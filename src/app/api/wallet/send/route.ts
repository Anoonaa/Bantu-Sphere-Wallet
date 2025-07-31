import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { findUserById, updateUserBalance } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const cookies = cookie.parse(request.headers.get("cookie") || "");
    const authToken = cookies.authToken;

    if (!authToken || authToken === "authenticated") {
      return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    }

    const user = findUserById(authToken);
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const body = await request.json();
    const { recipientEmail, amount, description } = body;

    if (!recipientEmail || !amount || amount <= 0) {
      return NextResponse.json({ message: "Invalid transfer data" }, { status: 400 });
    }

    const amountInCents = Math.round(amount * 100);

    // Check if sender has sufficient balance
    if (user.balance < amountInCents) {
      return NextResponse.json({ message: "Insufficient funds" }, { status: 400 });
    }

    // For demo purposes, we'll just deduct from sender's balance
    // In a real app, you'd find the recipient and add to their balance
    const newBalance = user.balance - amountInCents;
    const updated = updateUserBalance(user.id, newBalance);

    if (!updated) {
      return NextResponse.json({ message: "Transfer failed" }, { status: 500 });
    }

    // Create a transaction record (in a real app, you'd save this to a database)
    const transaction = {
      id: `tx_${Date.now()}`,
      from: user.email,
      to: recipientEmail,
      amount: amountInCents,
      description,
      status: 'completed',
      created: new Date().toISOString(),
      type: 'transfer',
    };

    return NextResponse.json({
      success: true,
      transaction,
      newBalance: newBalance,
      formattedBalance: (newBalance / 100).toFixed(2),
    });
  } catch (error) {
    console.error('Send error:', error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
