import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";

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

    // Mock recent recipients data - in production this would come from database
    const recentRecipients = [
      {
        id: "1",
        name: "John Doe",
        email: "john.doe@example.com",
        lastSent: "2024-01-15",
        amount: 50.00
      },
      {
        id: "2", 
        name: "Sarah Smith",
        email: "sarah.smith@example.com",
        lastSent: "2024-01-10",
        amount: 25.00
      },
      {
        id: "3",
        name: "Mike Johnson", 
        email: "mike.johnson@example.com",
        lastSent: "2024-01-08",
        amount: 100.00
      }
    ];

    return NextResponse.json({
      recipients: recentRecipients
    });
  } catch (error) {
    console.error('Recent recipients fetch error:', error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
