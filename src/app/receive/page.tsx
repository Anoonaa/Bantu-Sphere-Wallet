'use client';

import React, { useState, useEffect } from 'react';
import { Flex, Heading, Text, Button, Card, Badge, Icon, Grid, Input, Line } from '@once-ui-system/core';
import CardForm from '../../components/CardForm';
import type { CardData } from '../../types';

const ReceivePage: React.FC = () => {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [balance, setBalance] = useState<number>(0);
  const [countdownActive, setCountdownActive] = useState(false);
  const [countdown, setCountdown] = useState(300); // 5 minutes

  // Countdown timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdownActive && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (countdown === 0) {
      setCountdownActive(false);
      setAmount('');
    }
    return () => clearInterval(timer);
  }, [countdownActive, countdown]);

  useEffect(() => {
    fetchUserData();
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    try {
      const response = await fetch('/api/wallet/balance', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setBalance(data.balance || 0);
      }
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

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

  const handleQuickAmount = (quickAmount: string) => {
    setAmount(quickAmount);
    setCountdownActive(true);
    setCountdown(300); // 5 minutes
  };

  const handleCardPayment = async (cardData: CardData) => {
    setLoading(true);
    
    try {
      const cardNumber = cardData.cardNumber.replace(/\s/g, '');
      
      if (!countdownActive) {
        throw new Error('Transaction timeout. Please try again.');
      }

      // Test card scenarios
      if (cardNumber === '4000000000000002') {
        throw new Error('Payment declined. Please try a different card.');
      } else if (cardNumber === '4000000000009995') {
        throw new Error('Insufficient funds on the card.');
      } else if (cardNumber === '4000000000000069') {
        throw new Error('CVC check failed.');
      } else if (cardNumber === '4000000000000127') {
        throw new Error('ZIP code verification failed.');
      } else {
        const response = await fetch('/api/wallet/add-funds', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            amount: parseFloat(amount),
            description: `Wallet deposit of $${amount}`
          })
        });

        const result = await response.json();

        if (response.ok) {
          alert(`✅ Successfully added $${amount} to your wallet! New balance: $${result.formattedBalance}`);
          setAmount('');
          setCountdownActive(false);
        } else {
          throw new Error(result.message || 'Deposit failed. Please try again.');
        }
      }
    } catch (error: any) {
      alert(`❌ ${error.message || 'Payment failed. Please try again.'}`);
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

      {/* Main Content - Single Card with All Components */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          {/* Quick Add Amounts */}
          <Flex direction="column" gap="m">
            <Heading variant="heading-strong-m">Quick Add Amounts</Heading>
            <Grid columns="4" gap="m">
              {['25', '50', '100', '200'].map((value) => (
                <Button
                  key={value}
                  variant={amount === value ? 'primary' : 'secondary'}
                  size="m"
                  onClick={() => handleQuickAmount(value)}
                  style={{ height: '40px' }}
                >
                  ${value}
                </Button>
              ))}
            </Grid>
          </Flex>

          <Line background="neutral-alpha-medium" />

          {/* Custom Amount with Timer */}
          <Flex direction="column" gap="m">
            <Flex horizontal="between" vertical="center">
              <Heading variant="heading-strong-m">Custom Amount</Heading>
              {countdownActive && (
                <Badge
                  background={countdown <= 60 ? "warning-alpha-weak" : "neutral-alpha-weak"}
                  color={countdown <= 60 ? "warning-medium" : "neutral-medium"}
                >
                  Session expires in: {Math.floor(countdown / 60)}:{(countdown % 60).toString().padStart(2, '0')}
                </Badge>
              )}
            </Flex>

            <Input
              id="amount-input"
              type="number"
              placeholder="Enter amount (USD)"
              value={amount}
              onChange={(e) => {
                const value = e.target.value;
                setAmount(value);
                if (parseFloat(value) > 0) {
                  setCountdownActive(true);
                  setCountdown(300);
                }
              }}
              min="0.01"
              max="10000"
              step="0.01"
              required
              style={{ height: '48px', fontSize: '1.1rem' }}
            />
            
            <Text variant="body-default-s" color="neutral-medium">
              Enter any amount from $0.01 to $10,000. Funds will be added instantly to your wallet.
            </Text>
          </Flex>

          {/* Payment Form */}
          {amount && countdownActive && (
            <>
              <Line background="neutral-alpha-medium" />
              <Flex direction="column" gap="l">
                <Heading variant="heading-strong-m">Payment Details</Heading>
                <CardForm 
                  onSubmit={handleCardPayment}
                  loading={loading}
                  amount={amount}
                  showTestCards={true}
                />
              </Flex>
            </>
          )}
        </Flex>
      </Card>

      {/* Security Features */}
      <Grid columns="3" gap="m" fillWidth>
        <Card padding="m">
          <Flex direction="column" gap="s" horizontal="center">
            <Icon name="shield" size="m" color="success-medium" />
            <Text variant="body-strong-s" align="center">Bank-Level Security</Text>
          </Flex>
        </Card>
        <Card padding="m">
          <Flex direction="column" gap="s" horizontal="center">
            <Icon name="creditCard" size="m" color="brand-medium" />
            <Text variant="body-strong-s" align="center">Secure Processing</Text>
          </Flex>
        </Card>
        <Card padding="m">
          <Flex direction="column" gap="s" horizontal="center">
            <Icon name="zap" size="m" color="warning-medium" />
            <Text variant="body-strong-s" align="center">Instant Deposits</Text>
          </Flex>
        </Card>
      </Grid>
    </Flex>
  );
};

export default ReceivePage;
