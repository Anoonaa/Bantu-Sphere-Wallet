import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { createQRPayment, getUserQRPayments, processQRPayment } from "@/lib/database";

export async function GET(request: NextRequest) {
  try {
    const cookieHeader = request.headers.get("cookie") || "";
    const cookies = cookie.parse(cookieHeader);
    const authToken = cookies["auth-token"];

    if (!authToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse user data from auth cookie
    const userData = JSON.parse(authToken);
    if (!userData || !userData.id) {
      return NextResponse.json({ error: "Invalid authentication" }, { status: 401 });
    }

    // Fetch QR payments from database
    const qrPayments = await getUserQRPayments(userData.id);

    return NextResponse.json(qrPayments);
  } catch (error) {
    console.error("Error fetching QR payments:", error);
    return NextResponse.json(
      { error: "Failed to fetch QR payments" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const cookieHeader = request.headers.get("cookie") || "";
    const cookies = cookie.parse(cookieHeader);
    const authToken = cookies["auth-token"];

    if (!authToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse user data from auth cookie
    const userData = JSON.parse(authToken);
    if (!userData || !userData.id) {
      return NextResponse.json({ error: "Invalid authentication" }, { status: 401 });
    }

    const body = await request.json();
    const { amount, description, expiresInHours = 24 } = body;

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    // Calculate expiration time
    const expiresAt = new Date(Date.now() + expiresInHours * 60 * 60 * 1000).toISOString();

    // Create QR payment in database
    const qrPayment = await createQRPayment(userData.id, {
      amount: parseFloat(amount),
      description,
      expires_at: expiresAt
    });

    return NextResponse.json(qrPayment);
  } catch (error) {
    console.error("Error creating QR payment:", error);
    return NextResponse.json(
      { error: "Failed to create QR payment" },
      { status: 500 }
    );
  }
}
