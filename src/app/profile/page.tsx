"use client";

import { useState, useEffect } from "react";
import { Flex, Heading, Text, Button, Card, Grid, Icon, Badge, Input, Select } from "@once-ui-system/core";

interface User {
  id: string;
  email: string;
  name: string;
}

interface Transaction {
  id: string;
  type: string;
  amount: number;
  formattedAmount: string;
  description: string;
  status: string;
  created: string;
  isNegative: boolean;
}

interface Currency {
  code: string;
  name: string;
  symbol: string;
  balance: number;
  flag: string;
  isPrimary: boolean;
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
    fetchBalance();
    fetchCurrencies();
    fetchTransactions();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/check-auth', {
        credentials: 'include'
      });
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
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrencies = async () => {
    try {
      const response = await fetch('/api/wallet/currencies', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setCurrencies(data.currencies || []);
      }
    } catch (error) {
      console.error('Error fetching currencies:', error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await fetch('/api/wallet/history', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions?.slice(0, 3) || []); // Show only 3 recent transactions
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  return (
    <Flex fillWidth paddingX="m" paddingY="l" direction="column" gap="l">
      <Flex fillWidth horizontal="between" vertical="center">
        <Heading variant="display-strong-s">
          Profile
        </Heading>
        <Button href="/dashboard" variant="secondary">
          Back to Dashboard
        </Button>
      </Flex>

      {/* Profile / Account Information */}
      <Card padding="l" fillWidth style={{ 
        background: 'linear-gradient(135deg, var(--neutral-alpha-weak) 0%, var(--brand-alpha-weak) 100%)',
        border: '1px solid var(--neutral-border-medium)'
      }}>
        <Flex direction="column" gap="m">
          <Heading variant="heading-strong-m">Profile</Heading>
          <Text variant="body-default-m" color="neutral-medium">Account Information</Text>
          
          <Grid columns="3" gap="m" fillWidth>
            <Flex direction="column" gap="xs">
              <Text variant="body-default-s" color="neutral-medium">Full Name</Text>
              <Text variant="body-default-m" weight="strong">{user?.name || 'Demo User'}</Text>
            </Flex>
            <Flex direction="column" gap="xs">
              <Text variant="body-default-s" color="neutral-medium">Email Address</Text>
              <Text variant="body-default-m" weight="strong">{user?.email || 'demo@bantu-sphere.com'}</Text>
            </Flex>
            <Flex direction="column" gap="xs">
              <Text variant="body-default-s" color="neutral-medium">User ID</Text>
              <Text variant="body-default-m" weight="strong">{user?.id || '550e8400-e29b-41d4-a716-446655440000'}</Text>
            </Flex>
          </Grid>
        </Flex>
      </Card>

      {/* Enhanced Balance Card */}
      <Card padding="l" fillWidth style={{ 
        background: 'linear-gradient(135deg, var(--accent-alpha-weak) 0%, var(--brand-alpha-weak) 100%)',
        border: '1px solid var(--accent-border-medium)'
      }}>
        <Flex direction="column" gap="s">
          <Flex horizontal="between" vertical="center">
            <Text variant="body-default-s" color="neutral-medium">
              Total Balance
            </Text>
            <Icon name="eye" size="s" color="neutral-medium" />
          </Flex>
          <Heading variant="display-strong-l" color="accent-strong" style={{
            fontSize: '2.5rem',
            fontWeight: '700',
            letterSpacing: '-0.02em'
          }}>
            ${(balance / 100).toFixed(2)}
          </Heading>
          <Text variant="body-default-s" color="success-medium">
            +$124.50 this month
          </Text>
        </Flex>
      </Card>

      {/* Action Buttons */}
      <Grid columns="4" gap="m" fillWidth>
        <Button
          href="/send"
          variant="primary"
          style={{
            padding: '0.75rem',
            height: 'auto',
            flexDirection: 'column',
            gap: '0.25rem',
            borderRadius: 'var(--radius-m)'
          }}
        >
          <Icon name="send" size="s" />
          <Text variant="body-default-xs" weight="strong">Send</Text>
        </Button>
        
        <Button
          href="/receive"
          variant="secondary"
          style={{
            padding: '0.75rem',
            height: 'auto',
            flexDirection: 'column',
            gap: '0.25rem',
            borderRadius: 'var(--radius-m)',
            background: 'var(--success-medium)',
            color: 'var(--neutral-on-solid-strong)'
          }}
        >
          <Icon name="download" size="s" color="neutral-on-solid-strong" />
          <Text variant="body-default-xs" weight="strong" style={{ color: 'var(--neutral-on-solid-strong)' }}>Request</Text>
        </Button>
        
        <Button
          variant="tertiary"
          style={{
            padding: '0.75rem',
            height: 'auto',
            flexDirection: 'column',
            gap: '0.25rem',
            borderRadius: 'var(--radius-m)',
            background: 'var(--info-medium)',
            color: 'var(--neutral-on-solid-strong)'
          }}
        >
          <Icon name="upload" size="s" color="neutral-on-solid-strong" />
          <Text variant="body-default-xs" weight="strong" style={{ color: 'var(--neutral-on-solid-strong)' }}>Deposit</Text>
        </Button>
        
        <Button
          href="/qr"
          variant="danger"
          style={{
            padding: '0.75rem',
            height: 'auto',
            flexDirection: 'column',
            gap: '0.25rem',
            borderRadius: 'var(--radius-m)',
            background: 'var(--warning-medium)',
            color: 'var(--neutral-on-solid-strong)'
          }}
        >
          <Icon name="qrCode" size="s" color="neutral-on-solid-strong" />
          <Text variant="body-default-xs" weight="strong" style={{ color: 'var(--neutral-on-solid-strong)' }}>Scan</Text>
        </Button>
      </Grid>

      {/* Multi-Currency Wallet */}
      <Card padding="m" fillWidth>
        <Flex direction="column" gap="s">
          <Heading variant="heading-strong-m">Multi-Currency Wallet</Heading>
          <Grid columns="4" gap="s" fillWidth>
            {currencies.slice(0, 4).map((currency) => (
              <Flex key={currency.code} 
                paddingX="s" 
                paddingY="xs" 
                direction="column"
                gap="xs"
                horizontal="center"
                vertical="center"
                style={{ 
                  border: '1px solid var(--neutral-border-weak)',
                  borderRadius: 'var(--radius-s)',
                  background: currency.isPrimary ? 'var(--brand-alpha-weak)' : 'var(--neutral-alpha-weak)',
                  minHeight: '60px'
                }}
              >
                <Text style={{ fontSize: '1rem' }}>{currency.flag}</Text>
                <Text variant="body-default-xs" color="neutral-medium" weight="strong">
                  {currency.code}
                </Text>
                <Text variant="body-default-xs" color="neutral-strong" weight="strong">
                  {currency.symbol}{(currency.balance / 100).toFixed(2)}
                </Text>
              </Flex>
            ))}
          </Grid>
        </Flex>
      </Card>

      {/* Recent Transactions */}
      <Card padding="l" fillWidth>
        <Flex direction="column" gap="m">
          <Flex horizontal="between" vertical="center">
            <Heading variant="heading-strong-m">Recent Transactions</Heading>
            <Button href="/history" variant="tertiary">
              View All
            </Button>
          </Flex>
          
          {transactions.length === 0 ? (
            <Flex direction="column" gap="s" horizontal="center" paddingY="m">
              <Icon name="creditCard" size="m" color="neutral-medium" />
              <Text variant="body-default-s" color="neutral-medium" align="center">
                No recent transactions
              </Text>
            </Flex>
          ) : (
            <Flex direction="column" gap="s">
              {transactions.map((transaction) => (
                <Flex
                  key={transaction.id}
                  horizontal="between"
                  vertical="center"
                  paddingY="s"
                  paddingX="m"
                  style={{
                    border: '1px solid var(--neutral-border-weak)',
                    borderRadius: 'var(--radius-s)',
                    background: 'var(--neutral-alpha-weak)'
                  }}
                >
                  <Flex gap="s" vertical="center">
                    <div style={{
                      width: '32px',
                      height: '32px',
                      background: transaction.isNegative ? 'var(--danger-alpha-weak)' : 'var(--success-alpha-weak)',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Icon 
                        name={transaction.isNegative ? "arrowUp" : "arrowDown"} 
                        size="xs" 
                        color={transaction.isNegative ? "danger-medium" : "success-medium"} 
                      />
                    </div>
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-s" weight="strong">{transaction.description}</Text>
                      <Text variant="body-default-xs" color="neutral-medium">
                        {new Date(transaction.created).toLocaleDateString()} • {transaction.status}
                      </Text>
                    </Flex>
                  </Flex>
                  <Text 
                    variant="body-default-s" 
                    weight="strong"
                    color={transaction.isNegative ? "danger-medium" : "success-medium"}
                  >
                    {transaction.isNegative ? '-' : '+'}${(transaction.amount / 100).toFixed(2)}
                  </Text>
                </Flex>
              ))}
            </Flex>
          )}
        </Flex>
      </Card>
    </Flex>
  );
}
