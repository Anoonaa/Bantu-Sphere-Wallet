import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { findUserByEmail, validatePassword } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 }
      );
    }

    // Find user by email
    const user = findUserByEmail(email);
    if (!user) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Validate password
    if (!validatePassword(user, password)) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Create response with user data (excluding password)
    const userData = {
      id: user.id,
      email: user.email,
      name: user.name,
      balance: user.balance,
    };

    const response = NextResponse.json(
      { 
        success: true, 
        user: userData,
        message: "Login successful" 
      },
      { status: 200 }
    );

    // Set authentication cookie
    response.headers.set(
      "Set-Cookie",
      cookie.serialize("authToken", user.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24, // 24 hours
        sameSite: "strict",
        path: "/",
      })
    );

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
