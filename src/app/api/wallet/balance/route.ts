import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { findUserById } from "@/lib/auth";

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

    return NextResponse.json({
      balance: user.balance,
      formattedBalance: (user.balance / 100).toFixed(2), // Convert cents to dollars
    });
  } catch (error) {
    console.error('Balance fetch error:', error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
