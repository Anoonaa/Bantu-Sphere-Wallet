import { NextRequest, NextResponse } from "next/server";
import { createUser } from "@/lib/database";
import { createCustomer } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/database"; // Import supabaseAdmin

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

    // Create Stripe customer first
    const customer = await createCustomer(email, `${firstName} ${lastName}`, cardToken);

    // Create the user account with Stripe customer ID (this also creates a wallet)
    const user = await createUser(email, `${firstName} ${lastName}`, password);
    
    // Update user with Stripe customer ID
    const { error: updateError } = await supabaseAdmin
      .from('users')
      .update({ stripe_customer_id: customer.id })
      .eq('id', user.id);

    if (updateError) {
      throw new Error(`Failed to update user with Stripe customer ID: ${updateError.message}`);
    }

    // Return success response
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        stripeCustomerId: customer.id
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
