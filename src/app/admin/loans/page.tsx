"use client";

import { useState, useEffect } from "react";
import { 
  Flex, 
  Heading, 
  Text, 
  Button, 
  Card, 
  Grid,
  Icon,
  Badge,
  Spinner
} from "@once-ui-system/core";

interface LoanStats {
  totalLoans: number;
  activeLoans: number;
  totalPrincipal: number;
  totalOutstanding: number;
  totalCollected: number;
  overdueLoans: number;
  averageInterestRate: number;
}

interface Loan {
  id: string;
  reference_number: string;
  borrower: {
    first_name: string;
    last_name: string;
    email: string;
  };
  principal_amount: number;
  interest_rate: number;
  total_amount: number;
  amount_paid: number;
  balance_remaining: number;
  status: string;
  term_months: number;
  next_payment_date?: string;
  created_at: string;
}

export default function AdminLoanDashboard() {
  const [stats, setStats] = useState<LoanStats | null>(null);
  const [recentLoans, setRecentLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch loan statistics
      const statsResponse = await fetch('/api/admin/loans/stats', {
        credentials: 'include'
      });
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData.stats);
      }

      // Fetch recent loans
      const loansResponse = await fetch('/api/admin/loans?limit=5', {
        credentials: 'include'
      });
      if (loansResponse.ok) {
        const loansData = await loansResponse.json();
        setRecentLoans(loansData.loans || []);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'pending': return 'warning';
      case 'completed': return 'info';
      case 'defaulted': return 'danger';
      default: return 'neutral';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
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
      {/* Header */}
      <Flex fillWidth horizontal="between" vertical="center">
        <Flex direction="column" gap="xs">
          <Heading variant="display-strong-s">Loan Management</Heading>
          <Text variant="body-default-l" color="neutral-medium">
            Admin dashboard for loan portfolio management
          </Text>
        </Flex>
        <Flex gap="m">
          <Button href="/admin/loans/borrowers" variant="secondary">
            Manage Borrowers
          </Button>
          <Button href="/admin/loans/create" variant="primary">
            Create New Loan
          </Button>
        </Flex>
      </Flex>

      {/* Portfolio Statistics */}
      {stats && (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: 'var(--space-m)', 
          width: '100%' 
        }}>
          <Card padding="l" style={{ 
            background: 'linear-gradient(135deg, var(--brand-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
            border: '1px solid var(--brand-border-medium)',
            minWidth: '0',
            overflow: 'hidden'
          }}>
            <Flex direction="column" gap="s" style={{ minWidth: '0' }}>
              <Text variant="body-default-s" color="neutral-medium">Total Portfolio</Text>
              <Heading variant="display-strong-s" color="brand-medium" style={{ 
                wordBreak: 'break-word',
                fontSize: 'clamp(1.25rem, 2.5vw, 1.75rem)',
                lineHeight: '1.2'
              }}>
                {formatCurrency(stats.totalPrincipal)}
              </Heading>
              <Text variant="body-default-xs" color="neutral-medium">
                {stats.totalLoans} total loans
              </Text>
            </Flex>
          </Card>

          <Card padding="l" style={{ 
            background: 'linear-gradient(135deg, var(--success-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
            border: '1px solid var(--success-border-medium)',
            minWidth: '0',
            overflow: 'hidden'
          }}>
            <Flex direction="column" gap="s" style={{ minWidth: '0' }}>
              <Text variant="body-default-s" color="neutral-medium">Outstanding</Text>
              <Heading variant="display-strong-s" color="success-medium" style={{ 
                wordBreak: 'break-word',
                fontSize: 'clamp(1.25rem, 2.5vw, 1.75rem)',
                lineHeight: '1.2'
              }}>
                {formatCurrency(stats.totalOutstanding)}
              </Heading>
              <Text variant="body-default-xs" color="neutral-medium">
                {stats.activeLoans} active loans
              </Text>
            </Flex>
          </Card>

          <Card padding="l" style={{ 
            background: 'linear-gradient(135deg, var(--info-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
            border: '1px solid var(--info-border-medium)',
            minWidth: '0',
            overflow: 'hidden'
          }}>
            <Flex direction="column" gap="s" style={{ minWidth: '0' }}>
              <Text variant="body-default-s" color="neutral-medium">Collected</Text>
              <Heading variant="display-strong-s" color="info-medium" style={{ 
                wordBreak: 'break-word',
                fontSize: 'clamp(1.25rem, 2.5vw, 1.75rem)',
                lineHeight: '1.2'
              }}>
                {formatCurrency(stats.totalCollected)}
              </Heading>
              <Text variant="body-default-xs" color="neutral-medium">
                {stats.averageInterestRate}% avg. rate
              </Text>
            </Flex>
          </Card>

          <Card padding="l" style={{ 
            background: stats.overdueLoans > 0 ? 
              'linear-gradient(135deg, var(--danger-alpha-weak) 0%, var(--warning-alpha-weak) 100%)' :
              'linear-gradient(135deg, var(--neutral-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
            border: stats.overdueLoans > 0 ? 
              '1px solid var(--danger-border-medium)' : 
              '1px solid var(--neutral-border-medium)',
            minWidth: '0',
            overflow: 'hidden'
          }}>
            <Flex direction="column" gap="s" style={{ minWidth: '0' }}>
              <Text variant="body-default-s" color="neutral-medium">Overdue</Text>
              <Heading 
                variant="display-strong-s" 
                color={stats.overdueLoans > 0 ? "danger-medium" : "neutral-medium"}
                style={{ 
                  wordBreak: 'break-word',
                  fontSize: 'clamp(1.25rem, 2.5vw, 1.75rem)',
                  lineHeight: '1.2'
                }}
              >
                {stats.overdueLoans}
              </Heading>
              <Text variant="body-default-xs" color="neutral-medium">
                {stats.overdueLoans > 0 ? 'Needs attention' : 'All current'}
              </Text>
            </Flex>
          </Card>
        </div>
      )}

      {/* Quick Actions */}
      <Grid columns="3" gap="m" fillWidth>
        <Button
          href="/admin/loans/all"
          variant="secondary"
          size="m"
          prefixIcon="list"
          style={{ height: '60px', justifyContent: 'flex-start' }}
        >
          <Flex direction="column" gap="xs" horizontal="start">
            <Text variant="body-strong-s">View All Loans</Text>
            <Text variant="body-default-xs" color="neutral-medium">
              Complete loan portfolio
            </Text>
          </Flex>
        </Button>

        <Button
          href="/admin/loans/payments"
          variant="secondary"
          size="m"
          prefixIcon="creditCard"
          style={{ height: '60px', justifyContent: 'flex-start' }}
        >
          <Flex direction="column" gap="xs" horizontal="start">
            <Text variant="body-strong-s">Record Payment</Text>
            <Text variant="body-default-xs" color="neutral-medium">
              Process loan payments
            </Text>
          </Flex>
        </Button>

        <Button
          href="/admin/loans/reports"
          variant="secondary"
          size="m"
          prefixIcon="chart"
          style={{ height: '60px', justifyContent: 'flex-start' }}
        >
          <Flex direction="column" gap="xs" horizontal="start">
            <Text variant="body-strong-s">View Reports</Text>
            <Text variant="body-default-xs" color="neutral-medium">
              Analytics & insights
            </Text>
          </Flex>
        </Button>
      </Grid>

      {/* Recent Loans */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Flex horizontal="between" vertical="center">
            <Heading variant="heading-strong-m">Recent Loans</Heading>
            <Button href="/admin/loans/all" variant="tertiary">
              View All
            </Button>
          </Flex>

          <Flex direction="column" gap="m">
            {recentLoans.length > 0 ? (
              recentLoans.map((loan) => (
                <Card key={loan.id} padding="m" style={{ border: '1px solid var(--neutral-border-weak)' }}>
                  <Flex horizontal="between" vertical="center">
                    <Flex direction="column" gap="xs">
                      <Flex gap="m" vertical="center">
                        <Text variant="body-strong-s">
                          {loan.borrower.first_name} {loan.borrower.last_name}
                        </Text>
                        <Badge background={`${getStatusColor(loan.status)}-alpha-weak`} color={`${getStatusColor(loan.status)}-medium`}>
                          {loan.status}
                        </Badge>
                      </Flex>
                      <Text variant="body-default-s" color="neutral-medium">
                        {loan.reference_number} • {formatCurrency(loan.principal_amount)} @ {loan.interest_rate}%
                      </Text>
                    </Flex>
                    
                    <Flex direction="column" gap="xs" horizontal="end">
                      <Text variant="body-strong-s">
                        {formatCurrency(loan.balance_remaining)} remaining
                      </Text>
                      <Text variant="body-default-xs" color="neutral-medium">
                        {loan.next_payment_date ? 
                          `Next: ${formatDate(loan.next_payment_date)}` : 
                          'No upcoming payments'
                        }
                      </Text>
                    </Flex>
                  </Flex>
                </Card>
              ))
            ) : (
              <Flex direction="column" gap="m" horizontal="center" paddingY="xl">
                <Icon name="inbox" size="xl" color="neutral-medium" />
                <Text variant="body-default-m" color="neutral-medium">
                  No loans found
                </Text>
              </Flex>
            )}
          </Flex>
        </Flex>
      </Card>
    </Flex>
  );
}
