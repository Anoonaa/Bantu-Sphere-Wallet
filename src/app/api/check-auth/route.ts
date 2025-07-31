import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { findUserById } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const cookieHeader = request.headers.get("cookie") || "";
  const cookies = cookie.parse(cookieHeader);
  const authToken = cookies.authToken;

  if (!authToken) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  // Check if it's the old password-based auth
  if (authToken === "authenticated") {
    return NextResponse.json({ authenticated: true }, { status: 200 });
  }

  // Check if it's a user ID from the new login system
  const user = findUserById(authToken);
  if (user) {
    const userData = {
      id: user.id,
      email: user.email,
      name: user.name,
      balance: user.balance,
    };
    return NextResponse.json({ authenticated: true, user: userData }, { status: 200 });
  }

  return NextResponse.json({ authenticated: false }, { status: 401 });
}
