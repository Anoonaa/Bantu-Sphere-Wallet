import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { getUserTransactions } from "@/lib/database";

export async function GET(request: NextRequest) {
  try {
    const cookieHeader = request.headers.get("cookie") || "";
    const cookies = cookie.parse(cookieHeader);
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

    // For demo purposes, return mock data if user ID starts with "demo-"
    if (userData.id.startsWith('demo-')) {
      return NextResponse.json({
        transactions: [
          {
            id: '1',
            type: 'receive',
            amount: 500,
            formattedAmount: '$500.00',
            description: 'Initial deposit',
            status: 'completed',
            created: new Date().toISOString(),
            isNegative: false
          }
        ]
      });
    }

    // Fetch transactions from database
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
