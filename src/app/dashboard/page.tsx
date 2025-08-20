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
import { CurrencyConverter } from "@/components";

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
  { title: 'Multi-Currency Wallet', icon: 'globe', href: '/currencies', color: 'accent-medium', description: '' },
  { title: 'Transfer Money', icon: 'send', href: '/send', color: 'success-medium', description: '' },
  { title: 'Add Funds', icon: 'download', href: '/receive', color: 'brand-medium', description: '' },
  { title: 'Quick Pay', icon: 'qrCode', href: '/qr', color: 'info-medium', description: '' },
  { title: 'Loan Management', icon: 'creditCard', href: '/admin/loans', color: 'warning-medium', description: 'Admin loan system' },
  { title: 'Analytics', icon: 'chart', href: '/analytics', color: 'neutral-medium', description: '' },
  { title: 'Security', icon: 'shield', href: '/security', color: 'danger-medium', description: '' }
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
  const [monthlyStats, setMonthlyStats] = useState<{
    netChange: number;
    formattedNetChange: string;
    totalIncome: number;
    totalExpenses: number;
    transactionCount: number;
  }>({
    netChange: 0,
    formattedNetChange: '+$0.00',
    totalIncome: 0,
    totalExpenses: 0,
    transactionCount: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
    fetchBalance();
    fetchTransactions();
    fetchMonthlyStats();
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

  const fetchMonthlyStats = async () => {
    try {
      const response = await fetch('/api/wallet/monthly-stats', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setMonthlyStats(data.stats);
        }
      }
    } catch (error) {
      console.error('Error fetching monthly stats:', error);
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
      <Flex fillWidth direction="column" gap="m">
        <Heading variant="display-strong-s">
          Welcome back, {user?.name || 'User'}
        </Heading>
        <Flex fillWidth horizontal="between" vertical="center">
          <Text variant="body-default-l" color="neutral-medium">
            Your personal financial dashboard
          </Text>
          <Button onClick={logout} variant="secondary">
            Logout
          </Button>
        </Flex>
      </Flex>

      {/* Profile-style Balance + Action Buttons */}
      <Grid columns="2" gap="xl" fillWidth>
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
              ${balance.toFixed(2)}
            </Heading>
            <Text variant="body-default-s" color={monthlyStats.netChange >= 0 ? "success-medium" : "danger-medium"}>
              {monthlyStats.formattedNetChange} this month
            </Text>
          </Flex>
        </Card>

    <Card padding="xl">
          <Flex direction="column" gap="l" style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <Heading variant="heading-strong-m">Quick Actions</Heading>
            <Grid
              columns={3}
              gap="m"
              style={{
                width: '100%',
                maxWidth: '800px',
                margin: '0 auto'
              }}
            >
              {quickActions.map((action) => (
                <Button
                  key={action.title}
                  href={action.href}
                  variant="secondary"
                  size="m"
                  prefixIcon={action.icon as any}
                  style={{
                    height: '48px',
                    justifyContent: 'flex-start',
                    width: '100%'
                  }}
                >
                  {action.title}
                </Button>
              ))}
            </Grid>
          </Flex>
        </Card>
      </Grid>

      {/* Currency Converter */}
      <CurrencyConverter balance={balance} />

      {/* Security Settings */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Flex horizontal="between" vertical="center">
            <Heading variant="heading-strong-m">Security Settings</Heading>
            <Badge background="success-alpha-weak" color="success-medium">Up to date</Badge>
          </Flex>
          <Grid columns="2" gap="l" fillWidth>
            {[{title:'2FA',desc:'Extra layer of security',icon:'shield',status:'Enabled',color:'success-medium'},
              {title:'TX PIN',desc:'Require PIN for large transfers',icon:'lock',status:'Disabled',color:'warning-medium'},
              {title:'Device',desc:'New device login alerts',icon:'notifications',status:'Enabled',color:'success-medium'},
              {title:'Timeout',desc:'Auto logout after inactivity',icon:'timer',status:'Recommended',color:'accent-medium'}].map((f) => (
              <Card key={f.title} padding="m" style={{ 
                border: '1px solid var(--neutral-border-weak)',
                minWidth: '200px',
                maxWidth: '100%'
              }}>
                <Flex direction="column" gap="s">
                  <Flex horizontal="between" vertical="center" gap="m">
                    <Flex gap="s" vertical="center">
                      <Icon name={f.icon as any} size="m" color={f.color as any} />
                      <Text variant="body-default-m" weight="strong">{f.title}</Text>
                    </Flex>
                    <Badge 
                      background="neutral-alpha-weak"
                      color={f.color}
                      style={{ 
                        minWidth: '80px',
                        textAlign: 'center',
                        fontSize: '0.85rem'
                      }}
                    >
                      {f.status}
                    </Badge>
                  </Flex>
                  <Text variant="body-default-s" color="neutral-medium">{f.desc}</Text>
                </Flex>
              </Card>
            ))}
          </Grid>
        </Flex>
      </Card>

      {/* Extra Account Actions Section */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="m">
          <Heading variant="heading-strong-m">Account Actions</Heading>
          <Grid columns="3" gap="m" fillWidth>
            <Button href="/security" variant="secondary">Update Security Settings</Button>
            <Button href="/history" variant="secondary">Download Transaction History</Button>
            <Button href="/profile" variant="secondary">Manage Account</Button>
          </Grid>
        </Flex>
      </Card>
    </Flex>
  );
}
