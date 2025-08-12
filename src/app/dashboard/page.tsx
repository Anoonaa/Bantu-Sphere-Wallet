"use client";

import { useState, useEffect } from "react";
import { 
  Flex, 
  Heading, 
  Text, 
  Button, 
  Card, 
  Badge, 
  Spinner,
  Grid,
  Icon,
  Avatar,
  Row,
  Column 
} from "@once-ui-system/core";

interface User {
  id: string;
  email: string;
  name: string;
  balance: number;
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

interface QuickAction {
  title: string;
  icon: string;
  href: string;
  color: string;
  description: string;
}

const quickActions: QuickAction[] = [
  { title: 'Send Money', icon: 'send', href: '/send', color: 'accent-medium', description: 'Transfer funds instantly' },
  { title: 'Receive', icon: 'download', href: '/receive', color: 'success-medium', description: 'Add money to wallet' },
  { title: 'QR Pay', icon: 'qrCode', href: '/qr', color: 'info-medium', description: 'Scan & pay instantly' },
  { title: 'Pricing', icon: 'creditCard', href: '/pricing', color: 'brand-medium', description: 'Upgrade your plan' },
  { title: 'Invest', icon: 'trending', href: '/investment', color: 'warning-medium', description: 'Grow your portfolio' },
  { title: 'Currencies', icon: 'globe', href: '/currencies', color: 'brand-medium', description: 'Multi-currency wallet' },
  { title: 'Analytics', icon: 'chart', href: '/analytics', color: 'neutral-medium', description: 'Track your spending' },
  { title: 'Savings Goals', icon: 'target', href: '/savings', color: 'success-medium', description: 'Reach your goals' },
  { title: 'Security', icon: 'shield', href: '/security', color: 'danger-medium', description: 'Protect your account' }
];

const merchantLogos: { [key: string]: string } = {
  'Payment from John Doe': '👤',
  'Coffee Shop': '☕',
  'Gas Station': '⛽',
  'Grocery Store': '🛒',
  'Restaurant': '🍽️',
  'Online Purchase': '🛍️',
  'Transfer to Sarah Smith': '👤',
  'ATM Withdrawal': '🏧'
};

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
    fetchBalance();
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
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await fetch('/api/wallet/history', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions?.slice(0, 5) || []); // Show last 5 transactions
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/logout', { method: 'POST' });
      window.location.href = '/';
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <Flex fillWidth paddingY="128" horizontal="center">
        <Spinner />
      </Flex>
    );
  }

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      <Flex fillWidth horizontal="between" vertical="center">
        <Heading variant="display-strong-s">
          Welcome back, {user?.name || 'User'}!
        </Heading>
        <Button onClick={logout} variant="secondary">
          Logout
        </Button>
      </Flex>

      {/* Enhanced Balance Card with Animation */}
      <Card padding="xl" fillWidth style={{ 
        background: 'linear-gradient(135deg, var(--accent-alpha-weak) 0%, var(--brand-alpha-weak) 100%)',
        border: '1px solid var(--accent-border-medium)'
      }}>
        <Flex direction="column" gap="m">
          <Flex horizontal="between" vertical="center">
            <Text variant="body-default-s" color="neutral-medium">
              Total Balance
            </Text>
            <Icon name="visibility" size="s" color="neutral-medium" />
          </Flex>
          <Heading variant="display-strong-l" color="accent-strong" style={{
            fontSize: '3rem',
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

      {/* Quick Actions Grid */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Quick Actions</Heading>
          <Grid columns="3" gap="s" fillWidth>
            {quickActions.map((action) => (
              <Button
                key={action.title}
                href={action.href}
                variant="tertiary"
                style={{
                  padding: '1rem',
                  height: 'auto',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  border: '1px solid var(--neutral-border-weak)',
                  borderRadius: 'var(--radius-m)'
                }}
              >
                <Icon name={action.icon} size="m" color={action.color} />
                <Text style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '0.01em', whiteSpace: 'normal', wordBreak: 'break-word', textAlign: 'center' }}>{action.title}</Text>
                <Text style={{ fontSize: '0.95rem', whiteSpace: 'normal', wordBreak: 'break-word' }} color="neutral-medium" align="center">
                  {action.description}
                </Text>
              </Button>
            ))}
          </Grid>
        </Flex>
      </Card>

      {/* Financial Health Widget */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Flex horizontal="between" vertical="center">
            <Heading variant="heading-strong-m">Financial Health</Heading>
            <Badge background="success-alpha-weak" color="success-medium">Excellent</Badge>
          </Flex>
          <Grid columns="3" gap="m" fillWidth>
            <Card 
              padding="m" 
              style={{ 
                border: '1px solid var(--neutral-border-weak)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onClick={() => window.location.href = '/analytics'}
            >
              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">Spending</Text>
                <Text variant="body-default-m" color="success-medium">On Track</Text>
                <Text variant="body-default-xs">$2,450 / $3,000</Text>
              </Flex>
            </Card>
            <Card 
              padding="m" 
              style={{ 
                border: '1px solid var(--neutral-border-weak)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onClick={() => window.location.href = '/savings'}
            >
              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">Savings Goals</Text>
                <Text variant="body-default-m" color="info-medium">4 Active</Text>
                <Text variant="body-default-xs">$33,300 saved</Text>
              </Flex>
            </Card>
            <Card 
              padding="m" 
              style={{ 
                border: '1px solid var(--neutral-border-weak)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onClick={() => window.location.href = '/investment'}
            >
              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">Portfolio</Text>
                <Text variant="body-default-m" color="accent-medium">Growing</Text>
                <Text variant="body-default-xs">$8,112 (+2.1%)</Text>
              </Flex>
            </Card>
          </Grid>
        </Flex>
      </Card>

      {/* Enhanced Recent Transactions */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Flex horizontal="between" vertical="center">
            <Heading variant="heading-strong-m">Recent Transactions</Heading>
            <Button href="/history" variant="tertiary">
              View All
            </Button>
          </Flex>
          
          {transactions.length === 0 ? (
            <Text color="neutral-medium">No transactions yet</Text>
          ) : (
            <Flex direction="column" gap="m">
              {transactions.map((transaction) => (
                <Flex 
                  key={transaction.id}
                  horizontal="between" 
                  vertical="center"
                  paddingY="s"
                  style={{ 
                    borderBottom: '1px solid var(--neutral-border-weak)',
                    transition: 'all 0.2s ease',
                    cursor: 'pointer'
                  }}
                  className="transaction-row"
                >
                  <Flex gap="m" vertical="center">
                    <Flex
                      width="40"
                      height="40"
                      radius="full"
                      background="neutral-alpha-weak"
                      horizontal="center"
                      vertical="center"
                      style={{ fontSize: '1.2rem' }}
                    >
                      {merchantLogos[transaction.description] || '💳'}
                    </Flex>
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-m">{transaction.description}</Text>
                      <Flex gap="s" vertical="center">
                        <Text variant="body-default-xs" color="neutral-medium">
                          {new Date(transaction.created).toLocaleDateString()}
                        </Text>
                        <Badge background="neutral-alpha-weak">
                          {transaction.status}
                        </Badge>
                      </Flex>
                    </Flex>
                  </Flex>
                  <Flex vertical="center" gap="s">
                    <Text 
                      variant="body-default-m" 
                      color={transaction.isNegative ? "danger-medium" : "success-medium"}
                      weight="strong"
                    >
                      {transaction.isNegative ? '-' : '+'}${transaction.formattedAmount}
                    </Text>
                    <Icon 
                      name="chevronRight" 
                      size="xs" 
                      color="neutral-medium"
                    />
                  </Flex>
                </Flex>
              ))}
            </Flex>
          )}
        </Flex>
      </Card>
    </Flex>
  );
}
