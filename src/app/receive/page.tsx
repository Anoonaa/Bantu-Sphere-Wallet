"use client";

import { useState, useEffect } from "react";
import { Flex, Heading, Text, Button, Card, Badge, Icon, Grid, Input } from "@once-ui-system/core";
import CardForm from "../../components/CardForm";

interface CardData {
  cardNumber: string;
  expiryDate: string;
  cvc: string;
  cardholderName: string;
  zipCode: string;
}

export default function Receive() {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [balance, setBalance] = useState<number>(0);
  const [showCardForm, setShowCardForm] = useState(false);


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

  useEffect(() => {
    fetchUserData();
    fetchBalance();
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

  const handleAmountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount && parseFloat(amount) > 0) {
      setShowCardForm(true);
    }
  };

  const handleCardPayment = async (cardData: CardData) => {
    setLoading(true);
    
    try {
      const cardNumber = cardData.cardNumber.replace(/\s/g, '');
      
      // Test card scenarios - reject certain test cards
      if (cardNumber === '4000000000000002') {
        throw new Error('Payment declined. Please try a different card.');
      } else if (cardNumber === '4000000000009995') {
        throw new Error('Insufficient funds on the card.');
      } else if (cardNumber === '4000000000000069') {
        throw new Error('CVC check failed.');
      } else if (cardNumber === '4000000000000127') {
        throw new Error('ZIP code verification failed.');
      } else {
        // Valid card - proceed with adding funds to wallet
        const response = await fetch('/api/wallet/add-funds', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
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
          setShowCardForm(false);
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

  if (showCardForm) {
    return (
      <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
        <Flex fillWidth horizontal="between" vertical="center">
          <Heading variant="display-strong-s">
            Add ${amount} to Wallet
          </Heading>
          <Button onClick={() => setShowCardForm(false)} variant="secondary">
            Back
          </Button>
        </Flex>

        <Grid columns="2" gap="xl" fillWidth>
          {/* Order Summary */}
          <Card padding="xl" style={{ 
            background: 'linear-gradient(135deg, var(--brand-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
            border: '1px solid var(--brand-border-medium)'
          }}>
            <Flex direction="column" gap="l">
              <Heading variant="heading-strong-m">Deposit Summary</Heading>
              
              <Flex direction="column" gap="m">
                <Flex horizontal="between" vertical="center">
                  <Text variant="body-default-m" weight="strong">Amount to Add</Text>
                  <Badge background="success-alpha-weak" color="success-medium">
                    Instant
                  </Badge>
                </Flex>
                
                <Text variant="body-default-s" color="neutral-medium">
                  Funds will be available immediately in your wallet
                </Text>
                
                <Flex horizontal="between" vertical="center" paddingY="m">
                  <Text variant="body-default-m">Deposit Amount</Text>
                  <Text variant="body-default-m">${amount}</Text>
                </Flex>
                
                <Flex horizontal="between" vertical="center">
                  <Text variant="body-default-m">Processing Fee</Text>
                  <Text variant="body-default-m">$0.00</Text>
                </Flex>
                
                <div style={{ height: '1px', background: 'var(--neutral-border-medium)', margin: '8px 0' }} />
                
                <Flex horizontal="between" vertical="center">
                  <Text variant="heading-strong-m">Total Charge</Text>
                  <Text variant="heading-strong-m" color="brand-strong">
                    ${amount}
                  </Text>
                </Flex>
              </Flex>
              
              <Flex direction="column" gap="xs">
                <Text variant="body-default-s" weight="strong">Security Features:</Text>
                <Flex gap="s" vertical="center">
                  <Icon name="shield" size="xs" color="success-medium" />
                  <Text variant="body-default-xs" color="neutral-medium">256-bit SSL encryption</Text>
                </Flex>
                <Flex gap="s" vertical="center">
                  <Icon name="creditCard" size="xs" color="success-medium" />
                  <Text variant="body-default-xs" color="neutral-medium">PCI DSS compliant</Text>
                </Flex>
                <Flex gap="s" vertical="center">
                  <Icon name="bank" size="xs" color="success-medium" />
                  <Text variant="body-default-xs" color="neutral-medium">Bank-level security</Text>
                </Flex>
              </Flex>
            </Flex>
          </Card>

          {/* Payment Form */}
          <Card padding="xl">
            <Flex direction="column" gap="l">
              <Heading variant="heading-strong-m">Payment Method</Heading>
              <CardForm 
                onSubmit={handleCardPayment}
                loading={loading}
                amount={amount}
                showTestCards={true}
              />
            </Flex>
          </Card>
        </Grid>
      </Flex>
    );
  }

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      <Flex fillWidth horizontal="between" vertical="center">
        <Heading variant="display-strong-s">Add Money</Heading>
        <Flex gap="m" vertical="center">
          <Text variant="heading-default-m" color="brand-medium" weight="strong">
            Balance: ${balance.toFixed(2)}
          </Text>
          {user && (
            <Badge background="success-alpha-weak" color="success-medium">
              {user.email}
            </Badge>
          )}
        </Flex>
        <Button href="/dashboard" variant="secondary">
          Back to Dashboard
        </Button>
      </Flex>

      {/* Quick Amount Options */}
      <Flex fillWidth horizontal="center">
        <Card padding="xl" style={{ 
          width: '100%',
          maxWidth: '800px',
          background: 'linear-gradient(135deg, var(--brand-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
          border: '1px solid var(--brand-border-medium)'
        }}>
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m" align="center">Quick Add Amounts</Heading>
            <Grid columns="4" gap="m">
              {['25', '50', '100', '200'].map((quickAmount) => (
                <Button
                  key={quickAmount}
                  variant="secondary"
                  onClick={() => setAmount(quickAmount)}
                  style={{
                    borderColor: amount === quickAmount ? 'var(--brand-border-strong)' : undefined,
                    background: amount === quickAmount ? 'var(--brand-alpha-weak)' : undefined
                  }}
                >
                  ${quickAmount}
                </Button>
              ))}
            </Grid>
          </Flex>
        </Card>
      </Flex>

      {/* Amount Input Form */}
      <Flex fillWidth horizontal="center">
        <Card padding="xl" style={{ width: '100%', maxWidth: '500px' }}>
          <form onSubmit={handleAmountSubmit}>
            <Flex direction="column" gap="l" horizontal="center">
              <Heading variant="heading-strong-m" align="center">Custom Amount</Heading>
              
              <Flex direction="column" gap="s" style={{ width: '100%', maxWidth: '400px' }}>
                <Input
                  id="amount"
                  type="number"
                  label="Amount (USD)"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAmount(e.target.value)}
                  step="0.01"
                  min="0.01"
                  required
                  style={{ textAlign: 'center' }}
                />
              </Flex>

              <Text variant="body-default-s" color="neutral-medium" align="center">
                Enter any amount from $0.01 to $10,000. Funds will be added instantly to your Bantu-Sphere wallet.
              </Text>

              <Button 
                type="submit" 
                variant="tertiary" 
                disabled={!amount || parseFloat(amount) <= 0}
                size="l"
              >
                Continue to Payment → ${amount || '0.00'}
              </Button>
            </Flex>
          </form>
        </Card>
      </Flex>

      {/* Payment Methods Info */}
      <Flex fillWidth horizontal="center">
        <div style={{ width: '100%', maxWidth: '800px' }}>
          <Grid columns="3" gap="l" fillWidth>
            <Card padding="l">
              <Flex direction="column" gap="m" horizontal="center">
                <Icon name="creditCard" size="l" color="brand-medium" />
                <Text variant="body-default-s" weight="strong" align="center">Credit & Debit Cards</Text>
                <Text variant="body-default-xs" color="neutral-medium" align="center">
                  Visa, Mastercard, American Express, Discover
                </Text>
              </Flex>
            </Card>

            <Card padding="l">
              <Flex direction="column" gap="m" horizontal="center">
                <Icon name="shield" size="l" color="success-medium" />
                <Text variant="body-default-s" weight="strong" align="center">Secure Processing</Text>
                <Text variant="body-default-xs" color="neutral-medium" align="center">
                  Your payment information is encrypted and secure
                </Text>
              </Flex>
            </Card>

            <Card padding="l">
              <Flex direction="column" gap="m" horizontal="center">
                <Icon name="zap" size="l" color="warning-medium" />
                <Text variant="body-default-s" weight="strong" align="center">Instant Deposits</Text>
                <Text variant="body-default-xs" color="neutral-medium" align="center">
                  Funds appear in your wallet immediately
                </Text>
              </Flex>
            </Card>
          </Grid>
        </div>
      </Flex>

      {user && (
        <Card padding="l" fillWidth style={{ 
          background: 'linear-gradient(135deg, var(--info-alpha-weak) 0%, var(--neutral-alpha-weak) 100%)',
          border: '1px solid var(--info-border-medium)'
        }}>
          <Flex horizontal="between" vertical="center">
            <Flex direction="column" gap="xs">
              <Text variant="body-default-s" weight="strong">Account: {user.email}</Text>
              <Text variant="body-default-xs" color="neutral-medium">
                All deposits will be added to this account
              </Text>
            </Flex>
            <Badge background="success-alpha-weak" color="success-medium">
              Verified
            </Badge>
          </Flex>
        </Card>
      )}
    </Flex>
  );
}
