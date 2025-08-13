import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { getUserWallet } from "@/lib/database";

export async function GET(request: NextRequest) {
  try {
    const cookies = cookie.parse(request.headers.get("cookie") || "");
    const authToken = cookies["auth-token"];

    if (!authToken) {
      return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    }

    // Parse user data from auth cookie
    let userData;
    try {
      userData = JSON.parse(authToken);
    } catch (e) {
      return NextResponse.json({ message: "Invalid authentication token" }, { status: 401 });
    }

    if (!userData || !userData.id) {
      return NextResponse.json({ message: "Invalid authentication data" }, { status: 401 });
    }

    // For demo purposes, return mock data if user ID starts with "demo-"
    if (userData.id.startsWith('demo-')) {
      return NextResponse.json({
        balance: 1000.00,
        formattedBalance: "1,000.00",
      });
    }

    // Get wallet from database
    const wallet = await getUserWallet(userData.id);
    if (!wallet) {
      return NextResponse.json({ message: "Wallet not found" }, { status: 404 });
    }

    return NextResponse.json({
      balance: wallet.balance,
      formattedBalance: wallet.balance.toFixed(2),
    });
  } catch (error) {
    console.error('Balance fetch error:', error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
