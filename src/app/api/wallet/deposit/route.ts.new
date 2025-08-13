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

    // Determine if this is a test/demo account
    const isTestAccount = userData.id.startsWith('demo-') || 
                          userData.id.startsWith('test-') || 
                          userData.email.includes('demo') || 
                          userData.email.includes('test');

    const amountInCents = Math.round(amount * 100);
    const customerId = userData.stripeCustomerId || (isTestAccount ? 'cus_demo123' : undefined);

    try {
      // Create payment intent with test mode for test accounts
      const paymentIntent = await createPaymentIntent(
        amountInCents,
        'usd',
        customerId,
        isTestAccount // Enable test mode for test accounts
      );

      // Record the transaction
      await createTransaction(userData.id, {
        recipient_email: userData.email,
        amount: amount,
        type: 'deposit',
        status: isTestAccount ? 'completed' : 'pending', // Auto-complete for test accounts
        stripe_payment_intent_id: paymentIntent.id,
        description: isTestAccount ? 'Test wallet deposit' : 'Wallet deposit'
      });

      // For test accounts, also update the wallet balance immediately
      if (isTestAccount) {
        const wallet = await getUserWallet(userData.id);
        if (wallet) {
          await updateWalletBalance(wallet.id, wallet.balance + amount);
        }
      }

      return NextResponse.json({
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        testMode: isTestAccount
      });
    } catch (error) {
      console.error('Deposit error:', error);
      return NextResponse.json({ message: "Payment processing error", error: (error as Error).message }, { status: 500 });
    }
  } catch (error) {
    console.error('Deposit error:', error);
    return NextResponse.json({ message: "Server error", error: (error as Error).message }, { status: 500 });
  }
}
