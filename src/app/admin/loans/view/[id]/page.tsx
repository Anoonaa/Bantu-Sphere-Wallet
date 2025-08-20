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
import { useParams, useSearchParams } from "next/navigation";

interface Loan {
  id: string;
  reference_number: string;
  borrower: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
  };
  principal_amount: number;
  interest_rate: number;
  total_amount: number;
  amount_paid: number;
  balance_remaining: number;
  status: string;
  term_months: number;
  loan_type: string;
  purpose?: string;
  notes?: string;
  created_at: string;
  next_payment_date?: string;
}

interface Payment {
  id: string;
  payment_amount: number;
  payment_method: string;
  payment_date: string;
  notes?: string;
  created_at: string;
}

export default function LoanDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const loanId = params?.id as string;
  const paymentRecorded = searchParams?.get('payment_recorded') === 'true';

  const [loan, setLoan] = useState<Loan | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (loanId) {
      fetchLoanDetails();
      fetchPaymentHistory();
    }
  }, [loanId]);

  const fetchLoanDetails = async () => {
    try {
      const response = await fetch(`/api/admin/loans/${loanId}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setLoan(data.loan);
      }
    } catch (error) {
      console.error('Error fetching loan details:', error);
    }
  };

  const fetchPaymentHistory = async () => {
    try {
      const response = await fetch(`/api/admin/loans/payments?loan_id=${loanId}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setPayments(data.payments || []);
      }
    } catch (error) {
      console.error('Error fetching payment history:', error);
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

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getPaymentMethodDisplay = (method: string) => {
    switch (method) {
      case 'wallet': return 'Wallet Transfer';
      case 'bank_transfer': return 'Bank Transfer';
      case 'mobile_money': return 'Mobile Money';
      case 'cash': return 'Cash';
      default: return method;
    }
  };

  const calculateProgress = () => {
    if (!loan) return 0;
    return (loan.amount_paid / loan.total_amount) * 100;
  };

  if (loading) {
    return (
      <Flex fillWidth paddingY="128" horizontal="center">
        <Spinner />
      </Flex>
    );
  }

  if (!loan) {
    return (
      <Flex fillWidth paddingY="128" horizontal="center" direction="column" gap="m">
        <Icon name="alert" size="xl" color="danger-medium" />
        <Text variant="body-default-m" color="neutral-medium">
          Loan not found
        </Text>
        <Button href="/admin/loans/all" variant="primary">
          Back to All Loans
        </Button>
      </Flex>
    );
  }

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      {/* Header */}
      <Flex fillWidth horizontal="between" vertical="center">
        <Flex direction="column" gap="xs">
          <Heading variant="display-strong-s">Loan Details</Heading>
          <Text variant="body-default-l" color="neutral-medium">
            {loan.reference_number}
          </Text>
        </Flex>
        <Flex gap="m">
          <Button href="/admin/loans/all" variant="secondary">
            Back to All Loans
          </Button>
          {loan.status === 'active' && (
            <Button href={`/admin/loans/payments?loan=${loan.id}`} variant="primary">
              Record Payment
            </Button>
          )}
        </Flex>
      </Flex>

      {/* Success Message */}
      {paymentRecorded && (
        <Card padding="l" style={{ 
          background: 'linear-gradient(135deg, var(--success-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
          border: '1px solid var(--success-border-medium)'
        }}>
          <Flex gap="m" vertical="center">
            <Icon name="check" color="success-medium" />
            <Text variant="body-strong-s" color="success-medium">
              Payment recorded successfully! Loan details have been updated.
            </Text>
          </Flex>
        </Card>
      )}

      {/* Loan Overview */}
      <Card padding="xl">
        <Flex direction="column" gap="l">
          <Flex horizontal="between" vertical="center">
            <Heading variant="heading-strong-m">Loan Overview</Heading>
            <Flex gap="s">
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
          </Flex>

          <Flex direction="column" gap="m">
            <Flex horizontal="between" wrap gap="xl">
              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">Borrower</Text>
                <Text variant="body-strong-m">
                  {loan.borrower.first_name} {loan.borrower.last_name}
                </Text>
                <Text variant="body-default-s" color="neutral-medium">
                  {loan.borrower.email}
                </Text>
                <Text variant="body-default-s" color="neutral-medium">
                  {loan.borrower.phone}
                </Text>
              </Flex>

              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">Principal Amount</Text>
                <Text variant="body-strong-m">{formatCurrency(loan.principal_amount)}</Text>
              </Flex>

              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">Interest Rate</Text>
                <Text variant="body-strong-m">{loan.interest_rate}%</Text>
              </Flex>

              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">Term</Text>
                <Text variant="body-strong-m">{loan.term_months} months</Text>
              </Flex>

              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">Total Amount</Text>
                <Text variant="body-strong-m">{formatCurrency(loan.total_amount)}</Text>
              </Flex>

              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">Created</Text>
                <Text variant="body-strong-m">{formatDate(loan.created_at)}</Text>
              </Flex>
            </Flex>

            {loan.purpose && (
              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">Purpose</Text>
                <Text variant="body-default-s">{loan.purpose}</Text>
              </Flex>
            )}

            {loan.notes && (
              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">Notes</Text>
                <Text variant="body-default-s">{loan.notes}</Text>
              </Flex>
            )}
          </Flex>
        </Flex>
      </Card>

      {/* Payment Progress */}
      <Card padding="xl">
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Payment Progress</Heading>
          
          <Flex direction="column" gap="m">
            <Flex horizontal="between" wrap gap="xl">
              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">Amount Paid</Text>
                <Text variant="heading-strong-s" color="success-medium">
                  {formatCurrency(loan.amount_paid)}
                </Text>
              </Flex>

              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">Balance Remaining</Text>
                <Text variant="heading-strong-s" color="warning-medium">
                  {formatCurrency(loan.balance_remaining)}
                </Text>
              </Flex>

              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">Progress</Text>
                <Text variant="heading-strong-s">
                  {calculateProgress().toFixed(1)}%
                </Text>
              </Flex>
            </Flex>

            {/* Progress Bar */}
            <div style={{ 
              width: '100%', 
              height: '8px', 
              background: 'var(--neutral-border-weak)', 
              borderRadius: '4px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${calculateProgress()}%`,
                height: '100%',
                background: 'linear-gradient(90deg, var(--success-medium) 0%, var(--accent-medium) 100%)',
                transition: 'width 0.3s ease'
              }} />
            </div>
          </Flex>
        </Flex>
      </Card>

      {/* Payment History */}
      <Card padding="xl">
        <Flex direction="column" gap="l">
          <Flex horizontal="between" vertical="center">
            <Heading variant="heading-strong-m">Payment History</Heading>
            <Text variant="body-default-s" color="neutral-medium">
              {payments.length} payments
            </Text>
          </Flex>

          <Flex direction="column" gap="m">
            {payments.length > 0 ? (
              payments.map((payment) => (
                <Card key={payment.id} padding="m" style={{ border: '1px solid var(--neutral-border-weak)' }}>
                  <Flex horizontal="between" vertical="center">
                    <Flex direction="column" gap="xs">
                      <Text variant="body-strong-s">
                        {formatCurrency(payment.payment_amount)}
                      </Text>
                      <Text variant="body-default-s" color="neutral-medium">
                        {getPaymentMethodDisplay(payment.payment_method)} • {formatDate(payment.payment_date)}
                      </Text>
                      {payment.notes && (
                        <Text variant="body-default-xs" color="neutral-medium">
                          {payment.notes}
                        </Text>
                      )}
                    </Flex>
                    
                    <Text variant="body-default-xs" color="neutral-medium">
                      {formatDateTime(payment.created_at)}
                    </Text>
                  </Flex>
                </Card>
              ))
            ) : (
              <Flex direction="column" gap="m" horizontal="center" paddingY="xl">
                <Icon name="creditCard" size="xl" color="neutral-medium" />
                <Text variant="body-default-m" color="neutral-medium">
                  No payments recorded yet
                </Text>
                {loan.status === 'active' && (
                  <Button href={`/admin/loans/payments?loan=${loan.id}`} variant="primary">
                    Record First Payment
                  </Button>
                )}
              </Flex>
            )}
          </Flex>
        </Flex>
      </Card>
    </Flex>
  );
}
