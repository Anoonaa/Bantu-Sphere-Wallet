import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { getMonthlyTransactionStats } from "@/lib/database";

export async function GET(request: NextRequest) {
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

    // Get monthly transaction statistics
    const stats = await getMonthlyTransactionStats(userData.id);

    return NextResponse.json({
      success: true,
      stats: {
        totalIncome: stats.totalIncome,
        totalExpenses: stats.totalExpenses,
        netChange: stats.netChange,
        transactionCount: stats.transactionCount,
        formattedNetChange: `${stats.netChange >= 0 ? '+' : ''}$${Math.abs(stats.netChange).toFixed(2)}`
      }
    });
  } catch (error) {
    console.error('Monthly stats fetch error:', error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
