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

interface SecuritySetting {
  key: string;
  label: string;
  enabled: boolean;
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [securitySettings, setSecuritySettings] = useState<SecuritySetting[]>([
    { key: 'twoFactor', label: 'Two-Factor Authentication', enabled: true },
    { key: 'smsAlerts', label: 'SMS Alerts', enabled: true },
    { key: 'emailNotifications', label: 'Email Notifications', enabled: true },
    { key: 'transactionPin', label: 'Transaction PIN', enabled: false },
  ]);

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
              <Text variant="body-default-m" weight="strong">{user?.email || 'demo@bantu.cash'}</Text>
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
            ${balance.toFixed(2)}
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
            background: 'var(--success-medium)'
          }}
        >
          <Icon name="download" size="s" style={{ color: 'var(--neutral-solid-strong)' }} />
          <Text variant="body-default-xs" weight="strong" style={{ color: 'var(--neutral-solid-strong)' }}>Request</Text>
        </Button>
        
        <Button
          variant="tertiary"
          style={{
            padding: '0.75rem',
            height: 'auto',
            flexDirection: 'column',
            gap: '0.25rem',
            borderRadius: 'var(--radius-m)',
            background: 'var(--info-medium)'
          }}
        >
          <Icon name="upload" size="s" style={{ color: 'var(--neutral-solid-strong)' }} />
          <Text variant="body-default-xs" weight="strong" style={{ color: 'var(--neutral-solid-strong)' }}>Deposit</Text>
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
            background: 'var(--warning-medium)'
          }}
        >
          <Icon name="qrCode" size="s" style={{ color: 'var(--neutral-solid-strong)' }} />
          <Text variant="body-default-xs" weight="strong" style={{ color: 'var(--neutral-solid-strong)' }}>Scan</Text>
        </Button>
      </Grid>

      {/* Security Settings */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Security Settings</Heading>
          <Grid columns="1" gap="m" fillWidth>
            {securitySettings.map((setting) => (
              <Card key={setting.key} padding="l" style={{ border: '1px solid var(--neutral-border-weak)' }}>
                <Flex horizontal="between" vertical="center">
                  <Text variant="body-default-m" weight="strong">{setting.label}</Text>
                  <Button
                    variant={setting.enabled ? "primary" : "secondary"}
                    size="s"
                    onClick={() => {
                      setSecuritySettings(prev => prev.map(s => 
                        s.key === setting.key ? { ...s, enabled: !s.enabled } : s
                      ));
                    }}
                    style={{
                      minWidth: '100px',
                      background: setting.enabled ? 'var(--success-medium)' : 'var(--neutral-medium)',
                      color: 'var(--neutral-solid-strong)'
                    }}
                  >
                    {setting.enabled ? 'Enabled' : 'Disabled'}
                  </Button>
                </Flex>
              </Card>
            ))}
          </Grid>
        </Flex>
      </Card>

      {/* Account Actions (replaces Recent Transactions) */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="m">
          <Heading variant="heading-strong-m">Account Actions</Heading>
          <Grid columns="3" gap="m" fillWidth>
            <Button href="/security" variant="secondary">Update Security Settings</Button>
            <Button href="/history" variant="secondary">Download Transaction History</Button>
            <Button href="/login" variant="secondary">Change Password</Button>
          </Grid>
        </Flex>
      </Card>
    </Flex>
  );
}
