import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { getUserWallet, updateWalletBalance, createTransaction } from "@/lib/database";
import { isDemoAccount, getDemoTransactions } from "@/lib/demo-utils";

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

    // Update demo-state cookie if demo user for persistence
    const res = NextResponse.json({
      success: true,
      transaction,
      newBalance: updatedWallet.balance,
      formattedBalance: updatedWallet.balance.toFixed(2),
    });

    // If this is a demo account, persist state in cookie
    if (isDemoAccount(userData.id)) {
      const cookies = cookie.parse(request.headers.get("cookie") || "");
      let demoState: any = {};
      try {
        if (cookies["demo-state"]) {
          demoState = JSON.parse(cookies["demo-state"]);
        }
      } catch (e) {
        demoState = {};
      }

      // Update demo state with new balance and recent transactions
      if (!demoState.wallets) demoState.wallets = {};
      if (!demoState.transactions) demoState.transactions = {};

      demoState.wallets[userData.id] = { balance: updatedWallet.balance };
      demoState.transactions[userData.id] = getDemoTransactions(userData.id, 20).map(tx => ({
        id: tx.id,
        type: tx.type,
        amount: tx.amount,
        description: tx.description,
        status: tx.status,
        created_at: tx.created_at
      }));

      res.cookies.set('demo-state', JSON.stringify(demoState), {
        httpOnly: false,
        secure: false,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7 // 7 days
      });
    }

    return res;
  } catch (error) {
    console.error('Add funds error:', error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
