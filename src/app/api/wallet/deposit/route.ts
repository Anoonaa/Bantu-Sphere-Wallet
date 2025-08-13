import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { getUserWallet, updateWalletBalance, createTransaction } from "@/lib/database";
import { createPaymentIntent, createCustomer } from "@/lib/stripe";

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
    const { amount } = body; // Amount in dollars

    if (!amount || amount <= 0) {
      return NextResponse.json({ message: "Invalid amount" }, { status: 400 });
    }

    const amountInCents = Math.round(amount * 100);
    const customerId = userData.stripeCustomerId || 'cus_demo123'; // Use demo customer ID for test accounts

    // Create payment intent with test mode for demo accounts
    const paymentIntent = await createPaymentIntent(
      amountInCents,
      'usd',
      customerId,
      userData.id.startsWith('demo-') || userData.id.startsWith('test-') // Enable test mode for demo accounts
    );

    // Record the transaction
    await createTransaction(userData.id, {
      recipient_email: userData.email,
      amount: amount,
      type: 'deposit',
      status: 'pending',
      stripe_payment_intent_id: paymentIntent.id,
      description: 'Wallet deposit'
    });

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      amount: amountInCents,
    });
  } catch (error) {
    console.error('Deposit error:', error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
