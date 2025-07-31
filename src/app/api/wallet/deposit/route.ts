import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { findUserById, updateUserBalance } from "@/lib/auth";
import { createPaymentIntent, createCustomer } from "@/lib/stripe";

export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const { amount } = body; // Amount in dollars

    if (!amount || amount <= 0) {
      return NextResponse.json({ message: "Invalid amount" }, { status: 400 });
    }

    const amountInCents = Math.round(amount * 100);

    // Create or get Stripe customer
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await createCustomer(user.email, user.name);
      customerId = customer.id;
      // In a real app, you'd update the user record in the database
    }

    // Create payment intent
    const paymentIntent = await createPaymentIntent(amountInCents, 'usd', customerId);

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      amount: amountInCents,
    });
  } catch (error) {
    console.error('Deposit error:', error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
