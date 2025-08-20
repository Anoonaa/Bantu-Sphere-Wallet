"use client";

import { useState, useEffect } from "react";
import { 
  Flex, 
  Heading, 
  Text, 
  Button, 
  Card, 
  Input,
  Badge,
  Spinner,
  Icon
} from "@once-ui-system/core";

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
  loan_type: string;
  next_payment_date?: string;
  created_at: string;
}

export default function AllLoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      const response = await fetch('/api/admin/loans', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setLoans(data.loans || []);
      }
    } catch (error) {
      console.error('Error fetching loans:', error);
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

  const filteredLoans = loans.filter(loan => {
    const matchesSearch = 
      loan.reference_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.borrower.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.borrower.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.borrower.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || loan.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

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
          <Heading variant="display-strong-s">All Loans</Heading>
          <Text variant="body-default-l" color="neutral-medium">
            Complete loan portfolio overview
          </Text>
        </Flex>
        <Button href="/admin/loans/create" variant="primary">
          Create New Loan
        </Button>
      </Flex>

      {/* Search and Filters */}
      <Card padding="l">
        <Flex gap="m" vertical="center" wrap>
          <Input
            id="loan-search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by loan reference, borrower name, or email..."
            style={{ flex: 1, minWidth: '300px', textAlign: 'center' }}
          />
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '0.75rem',
              border: '1px solid var(--neutral-border-medium)',
              borderRadius: 'var(--radius-s)',
              background: 'var(--neutral-background-weak)',
              color: 'var(--neutral-text-strong)',
              minWidth: '150px',
              textAlign: 'center',
              appearance: 'none',
              cursor: 'pointer',
              backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
              backgroundPosition: 'right 0.5rem center',
              backgroundRepeat: 'no-repeat',
              backgroundSize: '1.5em 1.5em',
              paddingRight: '2.5rem'
            }}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="defaulted">Defaulted</option>
          </select>
          <Text variant="body-default-s" color="neutral-medium">
            {filteredLoans.length} of {loans.length} loans
          </Text>
        </Flex>
      </Card>

      {/* Loans List */}
      <Flex direction="column" gap="m">
        {filteredLoans.length > 0 ? (
          filteredLoans.map((loan) => (
            <Card key={loan.id} padding="l" style={{ border: '1px solid var(--neutral-border-weak)' }}>
              <Flex fillWidth horizontal="between" vertical="center">
                <Flex direction="column" gap="s" style={{ flex: 1 }}>
                  <Flex gap="m" vertical="center">
                    <Text variant="body-strong-m">
                      {loan.borrower.first_name} {loan.borrower.last_name}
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
                  
                  <Text variant="body-default-s" color="neutral-medium">
                    {loan.reference_number} • {loan.borrower.email}
                  </Text>
                  
                  <Flex gap="xl" wrap>
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-xs" color="neutral-medium">Principal</Text>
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
                      <Text variant="body-default-xs" color="neutral-medium">Total Amount</Text>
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
                    
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-xs" color="neutral-medium">Created</Text>
                      <Text variant="body-default-s">{formatDate(loan.created_at)}</Text>
                    </Flex>
                  </Flex>
                </Flex>
                
                <Flex gap="s" vertical="center">
                  <Button
                    href={`/admin/loans/view/${loan.id}`}
                    variant="secondary"
                    size="s"
                  >
                    View Details
                  </Button>
                  {loan.status === 'active' && (
                    <Button
                      href={`/admin/loans/payments?loan=${loan.id}`}
                      variant="primary"
                      size="s"
                    >
                      Record Payment
                    </Button>
                  )}
                </Flex>
              </Flex>
            </Card>
          ))
        ) : (
          <Card padding="xl">
            <Flex direction="column" gap="m" horizontal="center">
              <Icon name="creditCard" size="xl" color="neutral-medium" />
              <Text variant="body-default-m" color="neutral-medium">
                {searchTerm || statusFilter !== "all" ? 'No loans match your filters' : 'No loans found'}
              </Text>
              {!searchTerm && statusFilter === "all" && (
                <Button href="/admin/loans/create" variant="primary">
                  Create Your First Loan
                </Button>
              )}
            </Flex>
          </Card>
        )}
      </Flex>

      {/* Back Navigation */}
      <Card padding="l">
        <Flex gap="m">
          <Button href="/admin/loans" variant="tertiary">
            Back to Dashboard
          </Button>
          <Button href="/admin/loans/borrowers" variant="tertiary">
            Manage Borrowers
          </Button>
        </Flex>
      </Card>
    </Flex>
  );
}
