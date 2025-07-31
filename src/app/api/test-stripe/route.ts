import { NextRequest, NextResponse } from "next/server";
import { testStripeIntegration, testWalletOperations } from "@/lib/stripe-test";

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const testType = url.searchParams.get('type') || 'basic';

    if (testType === 'basic') {
      const result = await testStripeIntegration();
      return NextResponse.json(result);
    } else if (testType === 'operations') {
      const tests = await testWalletOperations();
      return NextResponse.json({ tests });
    } else {
      return NextResponse.json({ error: 'Invalid test type' }, { status: 400 });
    }
  } catch (error) {
    console.error('Test API error:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Unknown error',
        success: false 
      },
      { status: 500 }
    );
  }
}
