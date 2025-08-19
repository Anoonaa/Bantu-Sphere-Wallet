import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { getUserTransactions } from "@/lib/database";
import { isDemoAccount } from "@/lib/demo-utils";

export async function GET(request: NextRequest) {
  try {
  const cookieHeader1 = request.headers.get("cookie") || "";
  const cookies = cookie.parse(cookieHeader1);
    const authToken = cookies["auth-token"];

    if (!authToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse user data from auth cookie
    let userData;
    try {
      userData = JSON.parse(authToken);
    } catch (e) {
      return NextResponse.json({ error: "Invalid authentication token" }, { status: 401 });
    }

    if (!userData || !userData.id) {
      return NextResponse.json({ error: "Invalid authentication data" }, { status: 401 });
    }

    // If demo account, prefer transactions from cookie when present
  const cookieHeader2 = request.headers.get("cookie") || "";
  const parsedCookies = cookie.parse(cookieHeader2);
    if (isDemoAccount(userData.id) && parsedCookies["demo-state"]) {
      try {
        const state = JSON.parse(parsedCookies["demo-state"]);
        const demoTx = state?.transactions?.[userData.id];
        if (Array.isArray(demoTx)) {
          const formattedTransactions = demoTx.map((tx: any) => ({
            id: tx.id,
            type: tx.type,
            amount: tx.amount,
            formattedAmount: `$${Number(tx.amount).toFixed(2)}`,
            description: tx.description,
            status: tx.status,
            created: tx.created_at,
            isNegative: tx.type === 'send'
          }));
          return NextResponse.json({ transactions: formattedTransactions });
        }
      } catch {}
    }

    // Otherwise fetch from database or demo utils
    const transactions = await getUserTransactions(userData.id);

    // Transform transactions to match frontend expectations
    const formattedTransactions = transactions.map(tx => ({
      id: tx.id,
      type: tx.type,
      amount: tx.amount,
      formattedAmount: `$${tx.amount.toFixed(2)}`,
      description: tx.description,
      status: tx.status,
      created: tx.created_at,
      isNegative: tx.type === 'send'
    }));

    return NextResponse.json({
      transactions: formattedTransactions
    });
  } catch (error) {
    console.error("Error fetching transaction history:", error);
    return NextResponse.json(
      { error: "Failed to fetch transaction history" },
      { status: 500 }
    );
  }
}
