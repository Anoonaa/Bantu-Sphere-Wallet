import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { createTransaction, getUserWallet, updateWalletBalance, getUserByEmail } from "@/lib/database";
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
    const { 
      recipientEmail, 
      recipientName, 
      recipientSurname, 
      recipientPhone, 
      amount, 
      description, 
      paymentMethod 
    } = body;

    if (!recipientEmail || !recipientName || !recipientSurname || !recipientPhone || !amount || amount <= 0) {
      return NextResponse.json({ message: "Invalid transfer data - all fields required" }, { status: 400 });
    }

    if (!paymentMethod || !['bantucash', 'ecocash', 'bank'].includes(paymentMethod)) {
      return NextResponse.json({ message: "Invalid payment method" }, { status: 400 });
    }

    // Get sender's wallet - our updated function handles demo accounts
    const senderWallet = await getUserWallet(userData.id);
    if (!senderWallet) {
      return NextResponse.json({ message: "Wallet not found" }, { status: 404 });
    }

    // Check if sender has sufficient balance
    if (senderWallet.balance < amount) {
      return NextResponse.json({ message: "Insufficient funds" }, { status: 400 });
    }

    // Check if recipient exists (optional - you might want to allow sending to non-users)
    const recipient = await getUserByEmail(recipientEmail);
    
    console.log('Send transaction details:', {
      sender: userData.email,
      recipient: `${recipientName} ${recipientSurname} (${recipientEmail})`,
      phone: recipientPhone,
      amount,
      paymentMethod,
      description,
      recipientExists: !!recipient
    });
    
    // Create transaction record for sender with enhanced details  
    const senderTransaction = await createTransaction(userData.id, {
      recipient_email: recipientEmail,
      amount: amount,
      type: 'send',
      status: 'completed',
      description: description || `Transfer to ${recipientName} ${recipientSurname} (${recipientEmail}) via ${paymentMethod}`
    });

    // Update sender's balance
    const newSenderBalance = senderWallet.balance - amount;
    await updateWalletBalance(senderWallet.id, newSenderBalance, userData.id);

    console.log('Sender balance updated:', {
      oldBalance: senderWallet.balance,
      newBalance: newSenderBalance
    });

    // If recipient exists and has a wallet, update their balance and create receive transaction
    let recipientTransaction = null;
    if (recipient) {
      const recipientWallet = await getUserWallet(recipient.id);
      if (recipientWallet) {
        // Update recipient's balance
        const newRecipientBalance = recipientWallet.balance + amount;
        await updateWalletBalance(recipientWallet.id, newRecipientBalance, recipient.id);
        
        // Create receive transaction for recipient
        recipientTransaction = await createTransaction(recipient.id, {
          recipient_email: recipient.email,
          amount: amount,
          type: 'receive',
          status: 'completed',
          description: `Payment from ${userData.email}`
        });

        console.log('Recipient balance updated:', {
          recipientEmail: recipient.email,
          oldBalance: recipientWallet.balance,
          newBalance: newRecipientBalance,
          transactionCreated: !!recipientTransaction
        });
      } else {
        console.log('Recipient wallet not found for user:', recipient.email);
      }
    } else {
      console.log('Recipient user not found:', recipientEmail);
    }

    // Update demo-state cookie if demo user for persistence
    const res = NextResponse.json({
      success: true,
      senderTransaction,
      recipientTransaction,
      newBalance: newSenderBalance,
      formattedBalance: newSenderBalance.toFixed(2),
      recipientExists: !!recipient,
      message: recipient ? 
        `Successfully sent $${amount} to ${recipientEmail}` : 
        `Sent $${amount} to ${recipientEmail} (external recipient)`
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

      demoState.wallets[userData.id] = { balance: newSenderBalance };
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
    console.error('Send error:', error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
