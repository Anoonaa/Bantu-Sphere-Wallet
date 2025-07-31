"use client";

import { useState, useEffect } from "react";
import { Flex, Heading, Text, Button, Card, Input, Spinner } from "@once-ui-system/core";
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export default function Receive() {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/check-auth');
      if (response.ok) {
        const data = await response.json();
        if (data.user) {
          setUser(data.user);
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;

    setLoading(true);

    try {
      // Create payment intent
      const response = await fetch('/api/wallet/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: parseFloat(amount) })
      });

      const { clientSecret } = await response.json();

      // Redirect to Stripe Checkout or handle payment
      const stripe = await stripePromise;
      if (!stripe) return;

      // For demo purposes, let's simulate a successful payment
      // In a real app, you'd integrate with Stripe Elements or Checkout
      alert('Payment successful! (This is a demo - no real payment was processed)');
      setAmount('');
      
    } catch (error) {
      console.error('Deposit error:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      <Flex fillWidth horizontal="between" vertical="center">
        <Heading variant="display-strong-s">
          Add Money
        </Heading>
        <Button href="/dashboard" variant="secondary">
          Back to Dashboard
        </Button>
      </Flex>

      {/* Current Balance */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="m">
          <Text variant="body-default-s" color="neutral-medium">
            Current Balance
          </Text>
          <Heading variant="display-strong-l" color="accent-medium">
            ${user ? (user.balance / 100).toFixed(2) : '0.00'}
          </Heading>
        </Flex>
      </Card>

      {/* Add Money Form */}
      <Card padding="xl" fillWidth>
        <form onSubmit={handleDeposit}>
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m">Add Money to Wallet</Heading>
            
            <Input
              id="amount"
              type="number"
              label="Amount (USD)"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              step="0.01"
              min="0.01"
              required
            />

            <Text variant="body-default-s" color="neutral-medium">
              Funds will be added to your Bantu-Sphere wallet instantly using Stripe.
            </Text>

            <Button 
              type="submit" 
              variant="primary" 
              disabled={loading || !amount || parseFloat(amount) <= 0}
            >
              {loading ? <Spinner size="s" /> : `Add $${amount || '0.00'}`}
            </Button>
          </Flex>
        </form>
      </Card>

      {/* Quick Amount Buttons */}
      <Card padding="l" fillWidth>
        <Flex direction="column" gap="m">
          <Heading variant="heading-strong-s">Quick Amounts</Heading>
          <Flex gap="m" wrap>
            {['10', '25', '50', '100', '250'].map((quickAmount) => (
              <Button
                key={quickAmount}
                variant="secondary"
                onClick={() => setAmount(quickAmount)}
                size="s"
              >
                ${quickAmount}
              </Button>
            ))}
          </Flex>
        </Flex>
      </Card>

      {/* Payment Methods */}
      <Card padding="l" fillWidth>
        <Flex direction="column" gap="m">
          <Heading variant="heading-strong-s">Payment Methods</Heading>
          <Text variant="body-default-s" color="neutral-medium">
            • Credit/Debit Cards (Visa, Mastercard, American Express)
          </Text>
          <Text variant="body-default-s" color="neutral-medium">
            • Bank Transfer (ACH)
          </Text>
          <Text variant="body-default-s" color="neutral-medium">
            • Digital Wallets (Apple Pay, Google Pay)
          </Text>
          <Text variant="body-default-xs" color="neutral-weak">
            All payments are processed securely through Stripe.
          </Text>
        </Flex>
      </Card>
    </Flex>
  );
}
