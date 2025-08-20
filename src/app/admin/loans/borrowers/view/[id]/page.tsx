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
  Icon,
  Grid
} from "@once-ui-system/core";
import { useParams, useRouter } from "next/navigation";

interface Borrower {
  id: string;
  user_id?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  id_number: string;
  employment_status: 'employed' | 'self_employed' | 'unemployed' | 'business_owner';
  monthly_income: number;
  credit_score?: number;
  default_interest_rate?: number;
  status: 'active' | 'suspended' | 'blacklisted';
  created_at: string;
  updated_at: string;
}

interface Loan {
  id: string;
  borrower_id: string;
  borrower: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
  };
  reference_number: string;
  loan_type: string;
  principal_amount: number;
  interest_rate: number;
  term_months: number;
  total_amount: number;
  amount_paid: number;
  balance_remaining: number;
  status: string;
  created_at: string;
  next_payment_date?: string;
  purpose?: string;
}

export default function BorrowerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const borrowerId = params?.id as string;

  const [borrower, setBorrower] = useState<Borrower | null>(null);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (borrowerId) {
      fetchBorrowerDetails();
      fetchBorrowerLoans();
    }
  }, [borrowerId]);

  const fetchBorrowerDetails = async () => {
    try {
      const response = await fetch(`/api/admin/borrowers/${borrowerId}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setBorrower(data.borrower);
      }
    } catch (error) {
      console.error('Error fetching borrower details:', error);
    }
  };

  const fetchBorrowerLoans = async () => {
    try {
      const response = await fetch(`/api/admin/loans?borrower_id=${borrowerId}`, {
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
      case 'suspended': return 'warning';
      case 'blacklisted': return 'danger';
      case 'pending': return 'warning';
      case 'completed': return 'info';
      case 'defaulted': return 'danger';
      default: return 'neutral';
    }
  };

  const getEmploymentStatusText = (status: string) => {
    switch (status) {
      case 'employed': return 'Employed';
      case 'self_employed': return 'Self Employed';
      case 'unemployed': return 'Unemployed';
      case 'business_owner': return 'Business Owner';
      default: return status;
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

  const getTotalLoanAmount = () => {
    return loans.reduce((total, loan) => total + loan.total_amount, 0);
  };

  const getTotalOutstanding = () => {
    return loans.reduce((total, loan) => total + loan.balance_remaining, 0);
  };

  const getActiveLoanCount = () => {
    return loans.filter(loan => loan.status === 'active').length;
  };

  if (loading) {
    return (
      <Flex fillWidth paddingY="128" horizontal="center">
        <Spinner />
      </Flex>
    );
  }

  if (!borrower) {
    return (
      <Flex fillWidth paddingY="128" horizontal="center" direction="column" gap="m">
        <Icon name="warning" size="xl" color="danger-medium" />
        <Heading variant="heading-strong-m" color="danger-medium">
          Borrower Not Found
        </Heading>
        <Text variant="body-default-m" color="neutral-medium">
          The borrower you're looking for doesn't exist or has been removed.
        </Text>
        <Button href="/admin/loans/borrowers" variant="primary">
          Back to Borrowers
        </Button>
      </Flex>
    );
  }

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      {/* Header */}
      <Flex fillWidth horizontal="between" vertical="center">
        <Flex direction="column" gap="xs">
          <Heading variant="display-strong-s">
            {borrower.first_name} {borrower.last_name}
          </Heading>
          <Text variant="body-default-l" color="neutral-medium">
            Borrower Profile & Loan History
          </Text>
        </Flex>
        <Flex gap="m">
          <Button 
            href={`/admin/loans/create?borrower=${borrower.id}`}
            variant="primary"
          >
            Create New Loan
          </Button>
          <Button 
            href="/admin/loans/borrowers" 
            variant="secondary"
          >
            Back to Borrowers
          </Button>
        </Flex>
      </Flex>

      {/* Summary Cards */}
      <Grid columns="4" gap="l" fillWidth>
        <Card padding="l" style={{ 
          background: 'linear-gradient(135deg, var(--brand-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
          border: '1px solid var(--brand-border-medium)'
        }}>
          <Flex direction="column" gap="s">
            <Text variant="body-default-s" color="neutral-medium">Total Loans</Text>
            <Heading variant="display-strong-m" color="brand-medium">
              {loans.length}
            </Heading>
            <Text variant="body-default-xs" color="neutral-medium">
              All time
            </Text>
          </Flex>
        </Card>

        <Card padding="l" style={{ 
          background: 'linear-gradient(135deg, var(--success-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
          border: '1px solid var(--success-border-medium)'
        }}>
          <Flex direction="column" gap="s">
            <Text variant="body-default-s" color="neutral-medium">Active Loans</Text>
            <Heading variant="display-strong-m" color="success-medium">
              {getActiveLoanCount()}
            </Heading>
            <Text variant="body-default-xs" color="neutral-medium">
              Currently active
            </Text>
          </Flex>
        </Card>

        <Card padding="l" style={{ 
          background: 'linear-gradient(135deg, var(--warning-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
          border: '1px solid var(--warning-border-medium)'
        }}>
          <Flex direction="column" gap="s">
            <Text variant="body-default-s" color="neutral-medium">Total Borrowed</Text>
            <Heading variant="display-strong-m" color="warning-medium">
              {formatCurrency(getTotalLoanAmount())}
            </Heading>
            <Text variant="body-default-xs" color="neutral-medium">
              All time total
            </Text>
          </Flex>
        </Card>

        <Card padding="l" style={{ 
          background: 'linear-gradient(135deg, var(--danger-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
          border: '1px solid var(--danger-border-medium)'
        }}>
          <Flex direction="column" gap="s">
            <Text variant="body-default-s" color="neutral-medium">Outstanding</Text>
            <Heading variant="display-strong-m" color="danger-medium">
              {formatCurrency(getTotalOutstanding())}
            </Heading>
            <Text variant="body-default-xs" color="neutral-medium">
              Current balance
            </Text>
          </Flex>
        </Card>
      </Grid>

      {/* Borrower Information */}
      <Grid columns="2" gap="l" fillWidth>
        {/* Personal Information */}
        <Card padding="xl">
          <Flex direction="column" gap="l">
            <Flex horizontal="between" vertical="center">
              <Heading variant="heading-strong-m">Personal Information</Heading>
              <Badge 
                background={`${getStatusColor(borrower.status)}-alpha-weak`} 
                color={`${getStatusColor(borrower.status)}-medium`}
              >
                {borrower.status}
              </Badge>
            </Flex>
            
            <Flex direction="column" gap="m">
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Full Name</Text>
                <Text variant="body-strong-s">
                  {borrower.first_name} {borrower.last_name}
                </Text>
              </Flex>
              
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Email</Text>
                <Text variant="body-default-s">{borrower.email}</Text>
              </Flex>
              
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Phone</Text>
                <Text variant="body-default-s">{borrower.phone}</Text>
              </Flex>
              
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Address</Text>
                <Text variant="body-default-s" style={{ textAlign: 'right', maxWidth: '200px' }}>
                  {borrower.address}
                </Text>
              </Flex>
              
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">ID Number</Text>
                <Text variant="body-default-s">{borrower.id_number}</Text>
              </Flex>
              
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Member Since</Text>
                <Text variant="body-default-s">{formatDate(borrower.created_at)}</Text>
              </Flex>
            </Flex>
          </Flex>
        </Card>

        {/* Financial Information */}
        <Card padding="xl">
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m">Financial Information</Heading>
            
            <Flex direction="column" gap="m">
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Employment Status</Text>
                <Text variant="body-strong-s">
                  {getEmploymentStatusText(borrower.employment_status)}
                </Text>
              </Flex>
              
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Monthly Income</Text>
                <Text variant="body-strong-s" color="success-medium">
                  {formatCurrency(borrower.monthly_income)}
                </Text>
              </Flex>
              
              {borrower.credit_score && (
                <Flex horizontal="between">
                  <Text variant="body-default-s" color="neutral-medium">Credit Score</Text>
                  <Text variant="body-strong-s" 
                    color={borrower.credit_score >= 700 ? "success-medium" : 
                          borrower.credit_score >= 600 ? "warning-medium" : "danger-medium"}
                  >
                    {borrower.credit_score}
                  </Text>
                </Flex>
              )}
              
              {borrower.default_interest_rate && (
                <Flex horizontal="between">
                  <Text variant="body-default-s" color="neutral-medium">Default Interest Rate</Text>
                  <Text variant="body-strong-s" color="brand-medium">
                    {borrower.default_interest_rate}%
                  </Text>
                </Flex>
              )}
            </Flex>
          </Flex>
        </Card>
      </Grid>

      {/* Loan History */}
      <Card padding="xl">
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Loan History</Heading>
          
          {loans.length > 0 ? (
            <Flex direction="column" gap="m">
              {loans.map((loan) => (
                <Card key={loan.id} padding="l" style={{ border: '1px solid var(--neutral-border-weak)' }}>
                  <Flex fillWidth horizontal="between" vertical="center">
                    <Flex direction="column" gap="s" style={{ flex: 1 }}>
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
                      
                      <Flex gap="xl">
                        <Flex direction="column" gap="xs">
                          <Text variant="body-default-xs" color="neutral-medium">Principal</Text>
                          <Text variant="body-strong-s">
                            {formatCurrency(loan.principal_amount)}
                          </Text>
                        </Flex>
                        
                        <Flex direction="column" gap="xs">
                          <Text variant="body-default-xs" color="neutral-medium">Total Amount</Text>
                          <Text variant="body-strong-s">
                            {formatCurrency(loan.total_amount)}
                          </Text>
                        </Flex>
                        
                        <Flex direction="column" gap="xs">
                          <Text variant="body-default-xs" color="neutral-medium">Balance</Text>
                          <Text variant="body-strong-s" color="warning-medium">
                            {formatCurrency(loan.balance_remaining)}
                          </Text>
                        </Flex>
                        
                        <Flex direction="column" gap="xs">
                          <Text variant="body-default-xs" color="neutral-medium">Interest Rate</Text>
                          <Text variant="body-strong-s">
                            {loan.interest_rate}%
                          </Text>
                        </Flex>
                        
                        <Flex direction="column" gap="xs">
                          <Text variant="body-default-xs" color="neutral-medium">Created</Text>
                          <Text variant="body-default-s">
                            {formatDate(loan.created_at)}
                          </Text>
                        </Flex>
                      </Flex>
                    </Flex>
                    
                    <Flex gap="s" vertical="center">
                      <Button
                        href={`/admin/loans/view/${loan.id}`}
                        variant="secondary"
                        size="s"
                      >
                        View Loan
                      </Button>
                      {loan.status === 'active' && (
                        <Button
                          href={`/admin/loans/payments?loan_id=${loan.id}`}
                          variant="primary"
                          size="s"
                        >
                          Record Payment
                        </Button>
                      )}
                    </Flex>
                  </Flex>
                </Card>
              ))}
            </Flex>
          ) : (
            <Flex direction="column" gap="m" horizontal="center" paddingY="xl">
              <Icon name="creditCard" size="xl" color="neutral-medium" />
              <Text variant="body-default-m" color="neutral-medium">
                No loans found for this borrower
              </Text>
              <Button 
                href={`/admin/loans/create?borrower=${borrower.id}`}
                variant="primary"
              >
                Create First Loan
              </Button>
            </Flex>
          )}
        </Flex>
      </Card>
    </Flex>
  );
}
