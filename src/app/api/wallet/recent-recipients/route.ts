import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { getRecentRecipients } from "@/lib/database";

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

    // Get real recent recipients from database
    const recentRecipients = await getRecentRecipients(userData.id, 5);

    return NextResponse.json({
      recipients: recentRecipients
    });
  } catch (error) {
    console.error('Recent recipients fetch error:', error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
