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
  Icon
} from "@once-ui-system/core";

interface Loan {
  id: string;
  reference_number: string;
  principal_amount: number;
  interest_rate: number;
  total_amount: number;
  amount_paid: number;
  balance_remaining: number;
  status: string;
  term_months: number;
  loan_type: string;
  purpose?: string;
  created_at: string;
  next_payment_date?: string;
}

export default function BorrowerPortalPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    // Get user email from localStorage (in a real app, this would come from auth)
    const email = localStorage.getItem('demo_borrower_email') || 'john.doe@example.com';
    setUserEmail(email);
    fetchBorrowerLoans(email);
  }, []);

  const fetchBorrowerLoans = async (email: string) => {
    try {
      const response = await fetch(`/api/borrower/loans?email=${encodeURIComponent(email)}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setLoans(data.loans || []);
      }
    } catch (error) {
      console.error('Error fetching borrower loans:', error);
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

  const calculateProgress = (loan: Loan) => {
    return (loan.amount_paid / loan.total_amount) * 100;
  };

  const getTotalBalance = () => {
    return loans.reduce((total, loan) => total + loan.balance_remaining, 0);
  };

  const getActiveLoansCount = () => {
    return loans.filter(loan => loan.status === 'active').length;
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
      <Flex direction="column" gap="xs">
        <Heading variant="display-strong-s">My Loans</Heading>
        <Text variant="body-default-l" color="neutral-medium">
          Welcome back! Here are your loan details.
        </Text>
      </Flex>

      {/* Summary Cards */}
      <Flex gap="m" wrap>
        <Card padding="l" style={{ 
          flex: 1, 
          minWidth: '200px',
          background: 'linear-gradient(135deg, var(--brand-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
          border: '1px solid var(--brand-border-medium)'
        }}>
          <Flex direction="column" gap="s">
            <Text variant="body-default-s" color="neutral-medium">Total Outstanding</Text>
            <Heading variant="display-strong-m" color="brand-medium">
              {formatCurrency(getTotalBalance())}
            </Heading>
            <Text variant="body-default-xs" color="neutral-medium">
              Across {loans.length} loans
            </Text>
          </Flex>
        </Card>

        <Card padding="l" style={{ 
          flex: 1, 
          minWidth: '200px',
          background: 'linear-gradient(135deg, var(--success-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
          border: '1px solid var(--success-border-medium)'
        }}>
          <Flex direction="column" gap="s">
            <Text variant="body-default-s" color="neutral-medium">Active Loans</Text>
            <Heading variant="display-strong-m" color="success-medium">
              {getActiveLoansCount()}
            </Heading>
            <Text variant="body-default-xs" color="neutral-medium">
              Currently paying
            </Text>
          </Flex>
        </Card>
      </Flex>

      {/* Demo Login */}
      <Card padding="l" style={{ 
        background: 'linear-gradient(135deg, var(--info-alpha-weak) 0%, var(--neutral-alpha-weak) 100%)',
        border: '1px solid var(--info-border-medium)'
      }}>
        <Flex gap="m" vertical="center">
          <Icon name="info" color="info-medium" />
          <Flex direction="column" gap="xs" style={{ flex: 1 }}>
            <Text variant="body-strong-s" color="info-medium">Demo Mode</Text>
            <Text variant="body-default-s" color="neutral-medium">
              You're viewing loan data for: {userEmail}
            </Text>
          </Flex>
          <Button
            onClick={() => {
              const newEmail = prompt('Enter borrower email:', userEmail);
              if (newEmail) {
                localStorage.setItem('demo_borrower_email', newEmail);
                setUserEmail(newEmail);
                setLoading(true);
                fetchBorrowerLoans(newEmail);
              }
            }}
            variant="tertiary"
            size="s"
          >
            Switch Borrower
          </Button>
        </Flex>
      </Card>

      {/* Loans List */}
      <Flex direction="column" gap="m">
        <Heading variant="heading-strong-m">Your Loans</Heading>
        
        {loans.length > 0 ? (
          loans.map((loan) => (
            <Card key={loan.id} padding="l" style={{ border: '1px solid var(--neutral-border-weak)' }}>
              <Flex direction="column" gap="m">
                <Flex horizontal="between" vertical="center">
                  <Flex direction="column" gap="xs">
                    <Flex gap="m" vertical="center">
                      <Text variant="body-strong-m">
                        {loan.reference_number}
                      </Text>
                      <Badge 
                        background={`${getStatusColor(loan.status)}-alpha-weak`} 
                        color={`${getStatusColor(loan.status)}-medium`}
                      >
                        {loan.status}
                      </Badge>
                      <Badge background="neutral-alpha-weak" color="neutral-medium">
                        {loan.loan_type}
                      </Badge>
                    </Flex>
                    {loan.purpose && (
                      <Text variant="body-default-s" color="neutral-medium">
                        {loan.purpose}
                      </Text>
                    )}
                  </Flex>
                  
                  <Text variant="body-default-xs" color="neutral-medium">
                    Created {formatDate(loan.created_at)}
                  </Text>
                </Flex>

                <Flex gap="xl" wrap>
                  <Flex direction="column" gap="xs">
                    <Text variant="body-default-xs" color="neutral-medium">Original Amount</Text>
                    <Text variant="body-strong-s">{formatCurrency(loan.principal_amount)}</Text>
                  </Flex>
                  
                  <Flex direction="column" gap="xs">
                    <Text variant="body-default-xs" color="neutral-medium">Interest Rate</Text>
                    <Text variant="body-strong-s">{loan.interest_rate}%</Text>
                  </Flex>
                  
                  <Flex direction="column" gap="xs">
                    <Text variant="body-default-xs" color="neutral-medium">Term</Text>
                    <Text variant="body-strong-s">{loan.term_months} months</Text>
                  </Flex>
                  
                  <Flex direction="column" gap="xs">
                    <Text variant="body-default-xs" color="neutral-medium">Total Due</Text>
                    <Text variant="body-strong-s">{formatCurrency(loan.total_amount)}</Text>
                  </Flex>
                  
                  <Flex direction="column" gap="xs">
                    <Text variant="body-default-xs" color="neutral-medium">Paid</Text>
                    <Text variant="body-strong-s" color="success-medium">
                      {formatCurrency(loan.amount_paid)}
                    </Text>
                  </Flex>
                  
                  <Flex direction="column" gap="xs">
                    <Text variant="body-default-xs" color="neutral-medium">Remaining</Text>
                    <Text variant="body-strong-s" color="warning-medium">
                      {formatCurrency(loan.balance_remaining)}
                    </Text>
                  </Flex>
                </Flex>

                {/* Progress Bar */}
                <Flex direction="column" gap="xs">
                  <Flex horizontal="between">
                    <Text variant="body-default-xs" color="neutral-medium">Payment Progress</Text>
                    <Text variant="body-default-xs" color="neutral-medium">
                      {calculateProgress(loan).toFixed(1)}%
                    </Text>
                  </Flex>
                  <div style={{ 
                    width: '100%', 
                    height: '6px', 
                    background: 'var(--neutral-border-weak)', 
                    borderRadius: '3px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${calculateProgress(loan)}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, var(--success-medium) 0%, var(--accent-medium) 100%)',
                      transition: 'width 0.3s ease'
                    }} />
                  </div>
                </Flex>

                {loan.next_payment_date && (
                  <Flex gap="s" vertical="center" style={{ 
                    padding: '8px 12px', 
                    background: 'var(--warning-alpha-weak)', 
                    borderRadius: '8px' 
                  }}>
                    <Icon name="calendar" size="s" color="warning-medium" />
                    <Text variant="body-default-s" color="warning-medium">
                      Next payment due: {formatDate(loan.next_payment_date)}
                    </Text>
                  </Flex>
                )}
              </Flex>
            </Card>
          ))
        ) : (
          <Card padding="xl">
            <Flex direction="column" gap="m" horizontal="center">
              <Icon name="creditCard" size="xl" color="neutral-medium" />
              <Text variant="body-default-m" color="neutral-medium">
                No loans found for this email address
              </Text>
              <Text variant="body-default-s" color="neutral-medium">
                Contact your loan administrator if you believe this is an error
              </Text>
            </Flex>
          </Card>
        )}
      </Flex>

      {/* Quick Actions */}
      <Card padding="l">
        <Flex direction="column" gap="m">
          <Text variant="body-strong-m">Need Help?</Text>
          <Flex gap="m" wrap>
            <Button href="/dashboard" variant="tertiary" size="s">
              Back to Dashboard
            </Button>
            <Button href="/contact" variant="tertiary" size="s">
              Contact Support
            </Button>
            <Button href="/admin/loans" variant="tertiary" size="s">
              Admin Panel
            </Button>
          </Flex>
        </Flex>
      </Card>
    </Flex>
  );
}
