import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { findUserById } from "@/lib/auth";

// Mock transaction history for demo
const mockTransactions = [
  {
    id: 'tx_1',
    type: 'deposit',
    amount: 50000, // $500.00
    description: 'Initial deposit',
    status: 'completed',
    created: new Date(Date.now() - 86400000).toISOString(), // Yesterday
  },
  {
    id: 'tx_2',
    type: 'transfer',
    amount: -10000, // -$100.00
    description: 'Payment to John Doe',
    status: 'completed',
    created: new Date(Date.now() - 43200000).toISOString(), // 12 hours ago
  },
  {
    id: 'tx_3',
    type: 'deposit',
    amount: 25000, // $250.00
    description: 'Stripe payment',
    status: 'completed',
    created: new Date(Date.now() - 21600000).toISOString(), // 6 hours ago
  },
];

export async function GET(request: NextRequest) {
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

    // In a real app, you'd fetch transactions from a database
    const transactions = mockTransactions.map(tx => ({
      ...tx,
      formattedAmount: (Math.abs(tx.amount) / 100).toFixed(2),
      isNegative: tx.amount < 0,
    }));

    return NextResponse.json({ transactions });
  } catch (error) {
    console.error('History fetch error:', error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
