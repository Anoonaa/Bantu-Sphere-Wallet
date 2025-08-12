"use client";

import { useState, useEffect } from "react";
import { Flex, Heading, Text, Button, Card, Badge, Spinner } from "@once-ui-system/core";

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

export default function History() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState<number>(0);
  const [user, setUser] = useState<any>(null);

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

  useEffect(() => {
    fetchTransactions();
    fetchBalance();
    fetchUserData();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await fetch('/api/wallet/history', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        console.log('Transaction data received:', data);
        
        // Handle both formats: direct array or object with transactions property
        const transactionsList = data.transactions || data;
        setTransactions(Array.isArray(transactionsList) ? transactionsList : []);
      } else {
        console.error('Failed to fetch transactions:', response.status);
        setTransactions([]);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit': return '💰';
      case 'transfer': return '💸';
      case 'payment': return '💳';
      default: return '📄';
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
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl" horizontal="center">
      <Flex fillWidth horizontal="between" vertical="center" style={{ maxWidth: '1200px', width: '100%' }}>
        <Heading variant="display-strong-s" align="center">Transaction History</Heading>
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

      {/* Summary Cards */}
  <Flex gap="m" direction="column" fillWidth className="s-flex-row" style={{ maxWidth: '1200px', width: '100%' }}>
        <Card padding="l" fillWidth>
          <Flex direction="column" gap="xs">
            <Text variant="body-default-s" color="neutral-medium">
              Total Transactions
            </Text>
            <Heading variant="heading-strong-l">
              {transactions?.length || 0}
            </Heading>
          </Flex>
        </Card>
        
        <Card padding="l" fillWidth>
          <Flex direction="column" gap="xs">
            <Text variant="body-default-s" color="neutral-medium">
              This Month
            </Text>
            <Heading variant="heading-strong-l">
              ${transactions.reduce((sum, tx) => sum + Math.abs(tx.amount || 0), 0).toFixed(2)}
            </Heading>
          </Flex>
        </Card>
      </Flex>

      {/* Transactions List */}
  <Card padding="xl" fillWidth style={{ maxWidth: '1200px', width: '100%' }}>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">All Transactions</Heading>
          
          {transactions.length === 0 ? (
            <Flex direction="column" gap="m" vertical="center" paddingY="xl">
              <Text variant="heading-default-m" color="neutral-medium">
                No transactions found
              </Text>
              <Text variant="body-default-s" color="neutral-weak">
                Your transaction history will appear here once you start using your wallet.
              </Text>
              <Flex gap="m">
                <Button href="/receive" variant="primary">
                  Add Money
                </Button>
                <Button href="/send" variant="secondary">
                  Send Money
                </Button>
              </Flex>
            </Flex>
          ) : (
            <Flex direction="column" gap="0">
              {transactions.map((transaction, index) => (
                <Flex 
                  key={transaction.id}
                  horizontal="between" 
                  vertical="center"
                  paddingY="m"
                  paddingX="s"
                  style={{ 
                    borderBottom: index < transactions.length - 1 ? '1px solid var(--neutral-border-weak)' : 'none'
                  }}
                >
                  <Flex gap="m" vertical="center">
                    <Text variant="heading-default-l">
                      {getTransactionIcon(transaction.type)}
                    </Text>
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-m">{transaction.description}</Text>
                      <Flex gap="s" vertical="center">
                        <Text variant="body-default-xs" color="neutral-medium">
                          {new Date(transaction.created).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </Text>
                        <Text variant="body-default-xs" color="neutral-weak">
                          • {transaction.type}
                        </Text>
                      </Flex>
                    </Flex>
                  </Flex>
                  
                  <Flex vertical="center" gap="s">
                    <Text 
                      variant="body-default-m" 
                      color={transaction.isNegative ? "danger-medium" : "success-medium"}
                    >
                      {(transaction.isNegative ? '-' : '+') + `$${Math.abs(transaction.amount || 0).toFixed(2)}`}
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
