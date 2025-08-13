import Stripe from 'stripe';

// Only initialize Stripe if the secret key is available
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

let stripe: Stripe | null = null;

if (stripeSecretKey) {
  stripe = new Stripe(stripeSecretKey, {
    apiVersion: '2025-07-30.basil',
  });
}

export interface TransactionData {
  id: string;
  amount: number;
  currency: string;
  status: string;
  description: string;
  created: number;
  type: 'payment' | 'transfer' | 'deposit' | 'withdrawal';
}

export const createPaymentIntent = async (
  amount: number,
  currency: string = 'usd',
  customerId?: string,
  isTestMode: boolean = false
): Promise<Stripe.PaymentIntent> => {
  if (!stripe) {
    throw new Error('Stripe is not configured. Please add STRIPE_SECRET_KEY to your environment variables.');
  }

  // For test mode, always use test API key and test customer
  if (isTestMode) {
    const testParams: Stripe.PaymentIntentCreateParams = {
      amount,
      currency,
      automatic_payment_methods: { enabled: true },
      metadata: { isTestMode: 'true' },
      customer: 'cus_demo123',
      confirm: true, // Auto-confirm the payment
      payment_method: 'pm_card_visa', // Use test card
    };
    return await stripe.paymentIntents.create(testParams);
  }

  const params: Stripe.PaymentIntentCreateParams = {
    amount,
    currency,
    automatic_payment_methods: { enabled: true },
    metadata: { isTestMode: 'false' }
  };

  if (customerId) {
    params.customer = customerId;
  }
  if (isTestMode) {
    params.confirm = true;
    params.payment_method = 'pm_card_visa'; // Test payment method
  }

  return await stripe.paymentIntents.create(params);
};

export const createCustomer = async (
  email: string,
  name: string,
  paymentMethodToken?: string
): Promise<Stripe.Customer> => {
  if (!stripe) {
    throw new Error('Stripe is not configured. Please add STRIPE_SECRET_KEY to your environment variables.');
  }

  const params: Stripe.CustomerCreateParams = {
    email,
    name,
  };

  if (paymentMethodToken) {
    params.payment_method = paymentMethodToken;
  }

  return await stripe.customers.create(params);
};

export const retrievePaymentIntent = async (
  paymentIntentId: string
): Promise<Stripe.PaymentIntent> => {
  if (!stripe) {
    throw new Error('Stripe is not configured. Please add STRIPE_SECRET_KEY to your environment variables.');
  }

  return await stripe.paymentIntents.retrieve(paymentIntentId);
};

export const listCustomerPaymentIntents = async (
  customerId: string,
  limit: number = 10
): Promise<Stripe.ApiList<Stripe.PaymentIntent>> => {
  if (!stripe) {
    throw new Error('Stripe is not configured. Please add STRIPE_SECRET_KEY to your environment variables.');
  }

  return await stripe.paymentIntents.list({
    customer: customerId,
    limit,
  });
};

export const formatTransaction = (paymentIntent: Stripe.PaymentIntent): TransactionData => {
  return {
    id: paymentIntent.id,
    amount: paymentIntent.amount,
    currency: paymentIntent.currency,
    status: paymentIntent.status,
    description: paymentIntent.description || 'Payment',
    created: paymentIntent.created,
    type: 'payment',
  };
};

export default stripe;
