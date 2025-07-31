import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-07-30.basil',
});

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
  customerId?: string
): Promise<Stripe.PaymentIntent> => {
  const params: Stripe.PaymentIntentCreateParams = {
    amount,
    currency,
    automatic_payment_methods: {
      enabled: true,
    },
  };

  if (customerId) {
    params.customer = customerId;
  }

  return await stripe.paymentIntents.create(params);
};

export const createCustomer = async (
  email: string,
  name: string
): Promise<Stripe.Customer> => {
  return await stripe.customers.create({
    email,
    name,
  });
};

export const retrievePaymentIntent = async (
  paymentIntentId: string
): Promise<Stripe.PaymentIntent> => {
  return await stripe.paymentIntents.retrieve(paymentIntentId);
};

export const listCustomerPaymentIntents = async (
  customerId: string,
  limit: number = 10
): Promise<Stripe.ApiList<Stripe.PaymentIntent>> => {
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
