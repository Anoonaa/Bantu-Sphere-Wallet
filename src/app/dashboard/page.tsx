"use client";

import { useState, useEffect } from "react";
import { Flex, Heading, Text, Button, Card, Badge, Spinner } from "@once-ui-system/core";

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

  const fetchBalance = async () => {
    try {
      const response = await fetch('/api/wallet/balance');
      if (response.ok) {
        const data = await response.json();
        setBalance(data.balance);
      }
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await fetch('/api/wallet/history');
      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions.slice(0, 5)); // Show last 5 transactions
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

      {/* Balance Card */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="m">
          <Text variant="body-default-s" color="neutral-medium">
            Total Balance
          </Text>
          <Heading variant="display-strong-l" color="accent-medium">
            ${(balance / 100).toFixed(2)}
          </Heading>
          <Flex gap="m">
            <Button href="/send" variant="primary">
              Send Money
            </Button>
            <Button href="/receive" variant="secondary">
              Receive
            </Button>
          </Flex>
        </Flex>
      </Card>

      {/* Recent Transactions */}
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
                  style={{ borderBottom: '1px solid var(--neutral-border-weak)' }}
                >
                  <Flex direction="column" gap="xs">
                    <Text variant="body-default-m">{transaction.description}</Text>
                    <Text variant="body-default-xs" color="neutral-medium">
                      {new Date(transaction.created).toLocaleDateString()}
                    </Text>
                  </Flex>
                  <Flex vertical="center" gap="s">
                    <Text 
                      variant="body-default-m" 
                      color={transaction.isNegative ? "danger-medium" : "success-medium"}
                    >
                      {transaction.isNegative ? '-' : '+'}${transaction.formattedAmount}
                    </Text>
                    <Badge>
                      {transaction.status}
                    </Badge>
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
