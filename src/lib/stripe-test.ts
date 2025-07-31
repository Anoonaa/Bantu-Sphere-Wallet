// Simple test to validate Stripe integration
import Stripe from 'stripe';

// Test function to validate Stripe configuration
export async function testStripeIntegration() {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('STRIPE_SECRET_KEY is not configured');
    }

    if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
      throw new Error('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not configured');
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2025-07-30.basil',
    });

    // Test creating a payment intent (without charging)
    const paymentIntent = await stripe.paymentIntents.create({
      amount: 100, // $1.00 in cents
      currency: 'usd',
      automatic_payment_methods: {
        enabled: true,
      },
    });

    console.log('✅ Stripe integration test successful');
    console.log('Payment Intent ID:', paymentIntent.id);
    console.log('Client Secret available:', !!paymentIntent.client_secret);
    
    return {
      success: true,
      paymentIntentId: paymentIntent.id,
      message: 'Stripe integration is properly configured'
    };
  } catch (error) {
    console.error('❌ Stripe integration test failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      message: 'Stripe integration has issues'
    };
  }
}

// Function to test specific wallet operations
export async function testWalletOperations() {
  const tests = [];

  // Test 1: Payment Intent Creation
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2025-07-30.basil',
    });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: 2500, // $25.00
      currency: 'usd',
      metadata: {
        test: 'wallet_deposit',
        user_id: 'test_user'
      }
    });

    tests.push({
      test: 'Payment Intent Creation',
      status: 'PASS',
      details: `Created PI: ${paymentIntent.id}`
    });
  } catch (error) {
    tests.push({
      test: 'Payment Intent Creation',
      status: 'FAIL',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }

  // Test 2: Customer Creation
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2025-07-30.basil',
    });

    const customer = await stripe.customers.create({
      email: 'test@bantu-sphere.com',
      name: 'Test User',
      metadata: {
        wallet_user_id: 'test_123'
      }
    });

    tests.push({
      test: 'Customer Creation',
      status: 'PASS',
      details: `Created Customer: ${customer.id}`
    });

    // Clean up test customer
    await stripe.customers.del(customer.id);
  } catch (error) {
    tests.push({
      test: 'Customer Creation',
      status: 'FAIL',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }

  return tests;
}
