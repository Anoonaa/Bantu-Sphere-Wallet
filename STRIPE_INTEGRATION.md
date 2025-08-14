# Stripe Integration Guide

This document explains how Stripe is integrated in this project, how to run in test/demo mode, how real mode works, and what to configure for production.

## Overview

- Library: `src/lib/stripe.ts`
- Primary consumer: `src/app/api/wallet/deposit/route.ts`
- Modes:
  - Demo/Test mode: Uses mock Stripe objects. Safe to use without real keys.
  - Live mode: Uses real Stripe API with your live keys.

## Environment variables

Add these to `.env.local` (or `.env` in production environments):

- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` – Publishable key for client (optional in this server-centric flow)
- `STRIPE_SECRET_KEY` – Secret key for server (sk_test_... for test, sk_live_... for live)
- `STRIPE_WEBHOOK_SECRET` – Webhook secret if you enable webhooks (optional for current flow)

Example:

```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
```

Notes
- If `STRIPE_SECRET_KEY` is missing, the code automatically falls back to mock/test behavior.
- `NODE_ENV !== 'production'` is considered non-production for convenience.

## Library API (`src/lib/stripe.ts`)

- `createPaymentIntent(amount: number, currency = 'usd', customerId?: string, isTestMode = false)`
  - Test/demo mode or missing key: returns a mock Payment Intent (id `pi_mock_*`, status `succeeded`).
  - Live mode: calls `stripe.paymentIntents.create({ amount, currency, automatic_payment_methods: { enabled: true } })`.
  - Always returns an object with `id`, `client_secret`, `amount`, `currency`, `status`.

- `createCustomer(email: string, name: string, paymentMethodToken?: string, isTestMode = false)`
  - Test/demo mode or missing key: returns a mock Customer (id `cus_mock_*` or `cus_demo123`).
  - Live mode: calls `stripe.customers.create({ email, name, payment_method })`.

- `retrievePaymentIntent(paymentIntentId: string)`
  - If id starts with `pi_mock_` or Stripe is not configured: returns a mock intent.
  - Otherwise calls `stripe.paymentIntents.retrieve(id)`.

- `listCustomerPaymentIntents(customerId: string, limit = 10)`
  - For mock customers or missing Stripe: returns a mock list with one mock intent.
  - Otherwise calls `stripe.paymentIntents.list({ customer, limit })`.

- `formatTransaction(paymentIntent)`
  - Maps a Stripe PaymentIntent to a simple internal `TransactionData` shape.

Implementation details
- Stripe client is created only if `STRIPE_SECRET_KEY` is present.
- API version used: set in code via `apiVersion`.

## Demo/Test behavior

This app supports demo accounts without real Stripe keys:
- A user is considered demo/test if their id/email contains `demo` or `test`, or if the route explicitly passes `isTestMode = true`.
- In demo mode:
  - `createPaymentIntent` returns a mock intent immediately.
  - Wallet balance and transaction history are updated locally.
  - For `deposit` route, we also persist a small snapshot in the `demo-state` cookie so subsequent requests reflect the new balance/transactions.

Related files
- `src/lib/demo-utils.ts` – in-memory demo wallet and transaction helpers.
- `src/app/api/wallet/deposit/route.ts` – persists demo state to `demo-state` cookie after a successful (mock) payment.
- `src/app/api/wallet/balance/route.ts` – prefers `demo-state` cookie for demo users.
- `src/app/api/wallet/history/route.ts` – prefers `demo-state` cookie for demo users.

## API routes

- `POST /api/wallet/deposit`
  - Body: `{ amount: number }` (amount in dollars)
  - Flow:
    1. Parses `auth-token` cookie (must include a `user.id`).
    2. Detects demo/test mode.
    3. Calls `createPaymentIntent(...)`.
    4. Updates user wallet balance and creates a transaction record.
    5. If demo, updates `demo-state` cookie for balance/history.
  - Response: `{ clientSecret, paymentIntentId, success, testMode, transaction, newBalance }`.

- Other wallet routes reading updated state:
  - `GET /api/wallet/balance` – returns current balance.
  - `GET /api/wallet/history` – returns latest transactions.

## Testing locally

- Without any Stripe keys, demo deposits work using mock PaymentIntents.
- With test keys (`sk_test_*`), real Stripe test PaymentIntents are created.
- Make a deposit from the UI or via HTTP:

```bash
# Example (adjust cookie values for your session)
curl -X POST http://localhost:3000/api/wallet/deposit \
  -H 'Content-Type: application/json' \
  -H 'Cookie: auth-token={"id":"demo-1","email":"demo@bantu-cash.com"}' \
  -d '{"amount": 25}'
```

You should see `success: true` and the balance/history should reflect the change for demo users.

## Webhooks (optional)

Currently the deposit flow marks demo payments as completed immediately. For live payments:
- Add a webhook endpoint to receive `payment_intent.succeeded` and `payment_intent.payment_failed`.
- Verify signatures with `STRIPE_WEBHOOK_SECRET`.
- On `succeeded`, mark the transaction `completed` and ensure balance is updated once.

Recommended endpoint path: `/api/webhooks/stripe` (not implemented here by default).

## Going live checklist

- [ ] Replace all test/demo emails and IDs with real users in production.
- [ ] Set `STRIPE_SECRET_KEY` to your live key in production.
- [ ] Ensure `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` matches live environment.
- [ ] Add & verify a webhook endpoint and set `STRIPE_WEBHOOK_SECRET`.
- [ ] Disable any UI paths that force test mode.
- [ ] Confirm currency, statement descriptors, and any required metadata.

## Troubleshooting

- "Invalid API key": ensure `STRIPE_SECRET_KEY` is set in the server environment.
- Payments always succeed instantly: likely running in demo/test mode (expected for demos).
- Balance/history not updating in demo:
  - Ensure `demo-state` cookie is not blocked and is being set.
  - Confirm `src/app/api/wallet/deposit/route.ts` returns `newBalance` and writes the cookie.
  - The balance/history routes prefer the cookie for demo users.
- Mismatch between amounts:
  - `amount` is in dollars in API routes; `createPaymentIntent` expects cents. The route converts using `Math.round(amount * 100)`.

## Security notes

- Never expose `STRIPE_SECRET_KEY` to the client.
- Cookies storing demo state are intentionally non-HttpOnly for the demo experience. Do not persist sensitive data there. In production, use server-side persistence and secure cookies.

## Where to change behavior

- Change Stripe logic: `src/lib/stripe.ts`
- Change demo behavior: `src/lib/demo-utils.ts`
- Change deposit flow: `src/app/api/wallet/deposit/route.ts`
- Balance/History responses: `src/app/api/wallet/balance/route.ts`, `src/app/api/wallet/history/route.ts`
