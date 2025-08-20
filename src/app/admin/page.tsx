'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Flex, 
  Heading, 
  Text, 
  Card, 
  Button,
  Badge,
  Grid,
  Icon
} from "@once-ui-system/core";

interface DashboardStats {
  totalLoans: number;
  activeLoans: number;
  totalBorrowers: number;
  totalAmountLent: number;
  totalAmountPaid: number;
  overdueLoans: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>({
    totalLoans: 0,
    activeLoans: 0,
    totalBorrowers: 0,
    totalAmountLent: 0,
    totalAmountPaid: 0,
    overdueLoans: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      // Fetch loan statistics
      const loansResponse = await fetch('/api/admin/loans', {
        credentials: 'include'
      });
      
      const borrowersResponse = await fetch('/api/admin/borrowers', {
        credentials: 'include'
      });

      if (loansResponse.ok && borrowersResponse.ok) {
        const loansData = await loansResponse.json();
        const borrowersData = await borrowersResponse.json();

        if (loansData.success && borrowersData.success) {
          const loans = loansData.loans || [];
          const borrowers = borrowersData.borrowers || [];

          // Calculate statistics
          const activeLoans = loans.filter((loan: any) => loan.status === 'active').length;
          const totalAmountLent = loans.reduce((sum: number, loan: any) => sum + loan.principal_amount, 0);
          const totalAmountPaid = loans.reduce((sum: number, loan: any) => sum + loan.amount_paid, 0);
          const overdueLoans = loans.filter((loan: any) => {
            return loan.status === 'active' && loan.next_payment_date && 
                   new Date(loan.next_payment_date) < new Date();
          }).length;

          setStats({
            totalLoans: loans.length,
            activeLoans,
            totalBorrowers: borrowers.length,
            totalAmountLent,
            totalAmountPaid,
            overdueLoans
          });
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const quickActions = [
    {
      title: 'Create New Loan',
      description: 'Set up a new loan for a borrower',
      action: () => router.push('/admin/loans/create'),
      color: 'blue' as const
    },
    {
      title: 'Add Borrower',
      description: 'Register a new borrower in the system',
      action: () => router.push('/admin/loans/borrowers/create'),
      color: 'green' as const
    },
    {
      title: 'Record Payment',
      description: 'Process a loan payment',
      action: () => router.push('/admin/loans/payments'),
      color: 'purple' as const
    },
    {
      title: 'View All Loans',
      description: 'Browse and manage all loans',
      action: () => router.push('/admin/loans/all'),
      color: 'orange' as const
    }
  ];

  if (isLoading) {
    return (
      <Flex fillWidth paddingY="128" horizontal="center">
        <Text variant="body-default-m">Loading dashboard...</Text>
      </Flex>
    );
  }

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      {/* Header */}
      <Flex direction="column" gap="s">
        <Heading variant="display-strong-l">Admin Dashboard</Heading>
        <Text variant="body-default-l" color="neutral-medium">
          Manage loans, borrowers, and payments
        </Text>
      </Flex>

      {/* Statistics Cards */}
      <Grid columns="4" gap="l" fillWidth>
        <Card padding="l">
          <Flex direction="column" gap="s">
            <Text variant="body-default-s" color="neutral-medium">Total Loans</Text>
            <Heading variant="heading-strong-xl">{stats.totalLoans}</Heading>
          </Flex>
        </Card>

        <Card padding="l">
          <Flex direction="column" gap="s">
            <Text variant="body-default-s" color="neutral-medium">Active Loans</Text>
            <Heading variant="heading-strong-xl">{stats.activeLoans}</Heading>
            {stats.overdueLoans > 0 && (
              <Badge background="danger-alpha-weak" color="danger-medium">
                {stats.overdueLoans} overdue
              </Badge>
            )}
          </Flex>
        </Card>

        <Card padding="l">
          <Flex direction="column" gap="s">
            <Text variant="body-default-s" color="neutral-medium">Total Borrowers</Text>
            <Heading variant="heading-strong-xl">{stats.totalBorrowers}</Heading>
          </Flex>
        </Card>

        <Card padding="l">
          <Flex direction="column" gap="s">
            <Text variant="body-default-s" color="neutral-medium">Amount Lent</Text>
            <Heading variant="heading-strong-xl">{formatCurrency(stats.totalAmountLent)}</Heading>
            <Text variant="body-default-xs" color="neutral-medium">
              {formatCurrency(stats.totalAmountPaid)} paid back
            </Text>
          </Flex>
        </Card>
      </Grid>

      {/* Quick Actions */}
      <Flex direction="column" gap="l">
        <Heading variant="heading-strong-l">Quick Actions</Heading>
        <Grid columns="2" gap="l" fillWidth>
          {quickActions.map((action, index) => (
            <Card key={index} padding="l" style={{ cursor: 'pointer' }} onClick={action.action}>
              <Flex direction="column" gap="m">
                <Flex fillWidth horizontal="between" vertical="center">
                  <Heading variant="heading-strong-m">{action.title}</Heading>
                  <Badge background="success-alpha-weak" color="success-medium">Action</Badge>
                </Flex>
                <Text variant="body-default-m" color="neutral-medium">
                  {action.description}
                </Text>
                <Button variant="secondary" size="s" style={{ alignSelf: 'flex-start' }}>
                  Go to {action.title}
                </Button>
              </Flex>
            </Card>
          ))}
        </Grid>
      </Flex>

      {/* Recent Activity */}
      <Flex direction="column" gap="l">
        <Heading variant="heading-strong-l">Management Links</Heading>
        <Grid columns="3" gap="l" fillWidth>
          <Card padding="l">
            <Flex direction="column" gap="m">
              <Heading variant="heading-strong-m">Loan Management</Heading>
              <Flex direction="column" gap="s">
                <Button 
                  variant="tertiary" 
                  size="s" 
                  onClick={() => router.push('/admin/loans')}
                  style={{ justifyContent: 'flex-start' }}
                >
                  View All Loans
                </Button>
                <Button 
                  variant="tertiary" 
                  size="s" 
                  onClick={() => router.push('/admin/loans/create')}
                  style={{ justifyContent: 'flex-start' }}
                >
                  Create New Loan
                </Button>
                <Button 
                  variant="tertiary" 
                  size="s" 
                  onClick={() => router.push('/admin/loans/payments')}
                  style={{ justifyContent: 'flex-start' }}
                >
                  Record Payments
                </Button>
              </Flex>
            </Flex>
          </Card>

          <Card padding="l">
            <Flex direction="column" gap="m">
              <Heading variant="heading-strong-m">Borrower Management</Heading>
              <Flex direction="column" gap="s">
                <Button 
                  variant="tertiary" 
                  size="s" 
                  onClick={() => router.push('/admin/loans/borrowers')}
                  style={{ justifyContent: 'flex-start' }}
                >
                  View All Borrowers
                </Button>
                <Button 
                  variant="tertiary" 
                  size="s" 
                  onClick={() => router.push('/admin/loans/borrowers/create')}
                  style={{ justifyContent: 'flex-start' }}
                >
                  Add New Borrower
                </Button>
              </Flex>
            </Flex>
          </Card>

          <Card padding="l">
            <Flex direction="column" gap="m">
              <Heading variant="heading-strong-m">Reports & Analytics</Heading>
              <Flex direction="column" gap="s">
                <Button 
                  variant="tertiary" 
                  size="s" 
                  onClick={() => router.push('/admin/loans/all')}
                  style={{ justifyContent: 'flex-start' }}
                >
                  Loan Reports
                </Button>
                <Text variant="body-default-s" color="neutral-medium">
                  More reports coming soon...
                </Text>
              </Flex>
            </Flex>
          </Card>
        </Grid>
      </Flex>
    </Flex>
  );
}
