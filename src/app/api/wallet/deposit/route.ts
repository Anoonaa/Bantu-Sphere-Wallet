import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { getUserWallet, updateWalletBalance, createTransaction } from "@/lib/database";
import { createPaymentIntent } from "@/lib/stripe";
import { isDemoAccount } from "@/lib/demo-utils";

export async function POST(request: NextRequest) {
  try {
    const cookies = cookie.parse(request.headers.get("cookie") || "");
    const authToken = cookies["auth-token"];

    if (!authToken) {
      return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    }

    const userData = JSON.parse(authToken);
    if (!userData || !userData.id) {
      return NextResponse.json({ message: "Invalid authentication" }, { status: 401 });
    }

    const body = await request.json();
    const { amount } = body;
    if (!amount || amount <= 0) {
      return NextResponse.json({ message: "Invalid amount" }, { status: 400 });
    }

    const isTestAccount = isDemoAccount(userData.id) ||
      (typeof userData.email === 'string' && (userData.email.includes('demo') || userData.email.includes('test')));

    const amountInCents = Math.round(amount * 100);
    const customerId = userData.stripeCustomerId || (isTestAccount ? 'cus_demo123' : undefined);

    try {
      const paymentIntent = await createPaymentIntent(amountInCents, 'usd', customerId, isTestAccount);

      const wallet = await getUserWallet(userData.id);
      if (!wallet) {
        return NextResponse.json({ message: "Wallet not found" }, { status: 404 });
      }

      const newBalance = wallet.balance + amount;
      const updatedWallet = await updateWalletBalance(wallet.id, newBalance, userData.id);

      const transaction = await createTransaction(userData.id, {
        recipient_email: userData.email,
        amount,
        wallet_id: wallet.id,
        type: 'deposit',
        status: 'completed',
        stripe_payment_intent_id: paymentIntent.id,
        description: isTestAccount ? 'Test wallet deposit' : 'Wallet deposit'
      });

      // For demo accounts, persist balance and a small history snapshot in a cookie
      if (isTestAccount) {
        const cookieHeader = request.headers.get("cookie") || "";
        const parsed = cookie.parse(cookieHeader);
        let demoState: any = {};
        try {
          demoState = parsed["demo-state"] ? JSON.parse(parsed["demo-state"]) : {};
        } catch {}

        demoState.wallets = demoState.wallets || {};
        demoState.transactions = demoState.transactions || {};
        demoState.wallets[userData.id] = {
          balance: updatedWallet.balance
        };
        const tx = {
          id: transaction.id,
          type: transaction.type,
          amount: transaction.amount,
          description: transaction.description,
          status: transaction.status,
          created_at: transaction.created_at
        };
        const list = Array.isArray(demoState.transactions[userData.id]) ? demoState.transactions[userData.id] : [];
        demoState.transactions[userData.id] = [tx, ...list].slice(0, 20);

        const res = NextResponse.json({
          clientSecret: paymentIntent.client_secret,
          paymentIntentId: paymentIntent.id,
          testMode: isTestAccount,
          success: true,
          message: isTestAccount ? 'Test deposit successful' : 'Deposit successful',
          amount,
          transaction,
          newBalance: updatedWallet.balance
        });
        res.cookies.set('demo-state', JSON.stringify(demoState), {
          path: '/',
          httpOnly: false,
          sameSite: 'lax',
          maxAge: 60 * 60 * 24 * 7
        });
        return res;
      }

      return NextResponse.json({
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        testMode: isTestAccount,
        success: true,
        message: isTestAccount ? 'Test deposit successful' : 'Deposit successful',
        amount,
        transaction,
        newBalance: updatedWallet.balance
      });
    } catch (error) {
      console.error('Deposit error:', error);
      return NextResponse.json({
        message: "Payment processing error",
        error: error instanceof Error ? error.message : String(error)
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Deposit error:', error);
    return NextResponse.json({
      message: "Server error",
      error: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
