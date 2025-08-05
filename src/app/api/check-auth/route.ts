import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";

export async function GET(request: NextRequest) {
  const cookieHeader = request.headers.get("cookie") || "";
  const cookies = cookie.parse(cookieHeader);
  const authToken = cookies["auth-token"];

  if (!authToken) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  try {
    // Parse user data from auth cookie
    const userData = JSON.parse(authToken);
    if (userData && userData.id) {
      return NextResponse.json({ 
        authenticated: true, 
        user: userData 
      }, { status: 200 });
    }
  } catch (error) {
    // Invalid JSON in cookie
    console.error('Error parsing auth token:', error);
  }

  return NextResponse.json({ authenticated: false }, { status: 401 });
}
