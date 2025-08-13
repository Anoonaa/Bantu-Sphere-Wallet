import { NextRequest, NextResponse } from "next/server";
import { createUser } from "@/lib/database";
import { createCustomer } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      firstName,
      lastName,
      email,
      password,
      phoneNumber,
      planId,
      cardToken
    } = body;

    // Basic validation
    if (!email || !password || !firstName || !lastName || !phoneNumber) {
      return NextResponse.json({ 
        message: "All fields are required" 
      }, { status: 400 });
    }

    // Create the user account (this also creates a wallet)
    const user = await createUser(email, `${firstName} ${lastName}`, password);

    // Create Stripe customer for billing
    const customer = await createCustomer(email, `${firstName} ${lastName}`, cardToken);

    // Return success response
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      },
      message: "Account created successfully"
    }, { status: 201 });

  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json({ 
      message: error instanceof Error ? error.message : "Internal server error" 
    }, { status: 500 });
  }
}
