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
  Grid,
  Input
} from "@once-ui-system/core";
import { useParams, useRouter } from "next/navigation";
import CardForm from "../../../../components/CardForm";
import { CardData } from "../../../../types";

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

export default function LoanDetailPage() {
  const params = useParams();
  const router = useRouter();
  const loanId = params?.id as string;

  const [loan, setLoan] = useState<Loan | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);

  useEffect(() => {
    if (loanId) {
      fetchLoanDetails();
    }
  }, [loanId]);

  const fetchLoanDetails = async () => {
    try {
      const response = await fetch(`/api/borrower/loans/${loanId}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setLoan(data.loan);
      } else {
        console.error('Failed to fetch loan details:', response.status);
      }
    } catch (error) {
      console.error('Error fetching loan details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSubmit = async (cardData: CardData) => {
    if (!loan || !paymentAmount) {
      alert('Please enter a payment amount');
      return;
    }

    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid payment amount');
      return;
    }

    if (amount > loan.balance_remaining) {
      if (!confirm(`Payment amount exceeds remaining balance by $${(amount - loan.balance_remaining).toFixed(2)}. Continue?`)) {
        return;
      }
    }

    setPaymentLoading(true);

    try {
      const response = await fetch('/api/borrower/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          loan_id: loan.id,
          payment_amount: amount,
          payment_method: 'card',
          card_data: cardData
        }),
      });

      if (response.ok) {
        alert(`✅ Successfully paid $${amount.toFixed(2)} towards your loan!`);
        setShowPaymentModal(false);
        setPaymentAmount("");
        // Refresh loan data
        fetchLoanDetails();
      } else {
        const error = await response.json();
        alert(`❌ Payment failed: ${error.message}`);
      }
    } catch (error: any) {
      alert(`❌ ${error.message || 'Payment failed. Please try again.'}`);
    } finally {
      setPaymentLoading(false);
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

  const calculateProgress = () => {
    if (!loan) return 0;
    return (loan.amount_paid / loan.total_amount) * 100;
  };

  const isOverdue = () => {
    if (!loan?.next_payment_date || loan.status !== 'active') return false;
    return new Date(loan.next_payment_date) < new Date();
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
        <Icon name="warning" size="xl" color="danger-medium" />
        <Heading variant="heading-strong-m" color="danger-medium">
          Loan Not Found
        </Heading>
        <Text variant="body-default-m" color="neutral-medium">
          The loan you're looking for doesn't exist or you don't have access to it.
        </Text>
        <Button href="/borrower/loans" variant="primary">
          Back to My Loans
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
            Loan: {loan.reference_number}
          </Heading>
          <Text variant="body-default-l" color="neutral-medium">
            Detailed loan information and payment options
          </Text>
        </Flex>
        <Flex gap="m">
          {loan.status === 'active' && loan.balance_remaining > 0 && (
            <Button 
              variant="primary"
              onClick={() => setShowPaymentModal(true)}
            >
              Make Payment
            </Button>
          )}
          <Button href="/borrower/loans" variant="secondary">
            Back to My Loans
          </Button>
        </Flex>
      </Flex>

      {/* Loan Status Alert */}
      {isOverdue() && (
        <Card padding="l" style={{ 
          background: 'var(--danger-alpha-weak)',
          border: '1px solid var(--danger-border-medium)'
        }}>
          <Flex gap="m" vertical="center">
            <Icon name="warning" color="danger-medium" />
            <Flex direction="column" gap="xs">
              <Text variant="body-strong-s" color="danger-medium">
                Payment Overdue
              </Text>
              <Text variant="body-default-s" color="danger-medium">
                Your payment was due on {formatDate(loan.next_payment_date!)}. Please make a payment as soon as possible.
              </Text>
            </Flex>
          </Flex>
        </Card>
      )}

      {/* Loan Overview */}
      <Grid columns="3" gap="l" fillWidth>
        <Card padding="xl" style={{ 
          background: 'linear-gradient(135deg, var(--brand-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
          border: '1px solid var(--brand-border-medium)'
        }}>
          <Flex direction="column" gap="l">
            <Flex horizontal="between" vertical="center">
              <Heading variant="heading-strong-m">Loan Details</Heading>
              <Badge 
                background={`${getStatusColor(loan.status)}-alpha-weak`} 
                color={`${getStatusColor(loan.status)}-medium`}
              >
                {loan.status}
              </Badge>
            </Flex>
            
            <Flex direction="column" gap="m">
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Loan Type</Text>
                <Text variant="body-strong-s">{loan.loan_type}</Text>
              </Flex>
              
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Principal Amount</Text>
                <Text variant="body-strong-s">{formatCurrency(loan.principal_amount)}</Text>
              </Flex>
              
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Interest Rate</Text>
                <Text variant="body-strong-s">{loan.interest_rate}%</Text>
              </Flex>
              
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Term</Text>
                <Text variant="body-strong-s">{loan.term_months} months</Text>
              </Flex>
              
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Created</Text>
                <Text variant="body-strong-s">{formatDate(loan.created_at)}</Text>
              </Flex>

              {loan.purpose && (
                <Flex horizontal="between">
                  <Text variant="body-default-s" color="neutral-medium">Purpose</Text>
                  <Text variant="body-strong-s" style={{ textAlign: 'right', maxWidth: '150px' }}>
                    {loan.purpose}
                  </Text>
                </Flex>
              )}
            </Flex>
          </Flex>
        </Card>

        <Card padding="xl" style={{ 
          background: 'linear-gradient(135deg, var(--success-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
          border: '1px solid var(--success-border-medium)'
        }}>
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m">Payment Summary</Heading>
            
            <Flex direction="column" gap="m">
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Total Amount</Text>
                <Text variant="body-strong-s">{formatCurrency(loan.total_amount)}</Text>
              </Flex>
              
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Amount Paid</Text>
                <Text variant="body-strong-s" color="success-medium">
                  {formatCurrency(loan.amount_paid)}
                </Text>
              </Flex>
              
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Balance Remaining</Text>
                <Text variant="heading-strong-s" color="warning-medium">
                  {formatCurrency(loan.balance_remaining)}
                </Text>
              </Flex>

              {loan.next_payment_date && (
                <Flex horizontal="between">
                  <Text variant="body-default-s" color="neutral-medium">Next Payment Due</Text>
                  <Text variant="body-strong-s" color={isOverdue() ? "danger-medium" : "neutral-strong"}>
                    {formatDate(loan.next_payment_date)}
                  </Text>
                </Flex>
              )}
            </Flex>
          </Flex>
        </Card>

        <Card padding="xl" style={{ 
          background: 'linear-gradient(135deg, var(--info-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
          border: '1px solid var(--info-border-medium)'
        }}>
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m">Payment Progress</Heading>
            
            <Flex direction="column" gap="m">
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Progress</Text>
                <Text variant="body-strong-s" color="info-medium">
                  {calculateProgress().toFixed(1)}%
                </Text>
              </Flex>
              
              <div style={{ 
                width: '100%', 
                height: '12px', 
                background: 'var(--neutral-border-weak)', 
                borderRadius: '6px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${calculateProgress()}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, var(--success-medium) 0%, var(--accent-medium) 100%)',
                  transition: 'width 0.3s ease'
                }} />
              </div>
              
              <Text variant="body-default-xs" color="neutral-medium" align="center">
                {formatCurrency(loan.amount_paid)} of {formatCurrency(loan.total_amount)} paid
              </Text>
            </Flex>
          </Flex>
        </Card>
      </Grid>

      {/* Quick Actions */}
      <Card padding="l">
        <Flex direction="column" gap="m">
          <Text variant="body-strong-m">Quick Actions</Text>
          <Flex gap="m" wrap>
            {loan.status === 'active' && loan.balance_remaining > 0 && (
              <Button 
                variant="primary" 
                size="s"
                onClick={() => setShowPaymentModal(true)}
              >
                Make Payment
              </Button>
            )}
            <Button href="/borrower/loans" variant="tertiary" size="s">
              View All Loans
            </Button>
            <Button href="/contact" variant="tertiary" size="s">
              Contact Support
            </Button>
            <Button href="/dashboard" variant="tertiary" size="s">
              Back to Dashboard
            </Button>
          </Flex>
        </Flex>
      </Card>

      {/* Payment Modal */}
      {showPaymentModal && (
        <>
          {/* Modal Backdrop */}
          <div 
            style={{ 
              position: 'fixed', 
              top: 0, 
              left: 0, 
              right: 0, 
              bottom: 0, 
              backgroundColor: 'rgba(0, 0, 0, 0.6)', 
              zIndex: 999,
              backdropFilter: 'blur(4px)',
              transition: 'all 0.2s ease'
            }}
            onClick={() => setShowPaymentModal(false)}
          />
          
          {/* Payment Modal */}
          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 1000,
              width: '90%',
              maxWidth: '900px',
              maxHeight: '90vh',
              overflow: 'auto'
            }}
          >
            <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
              <Flex fillWidth horizontal="between" vertical="center">
                <Heading variant="display-strong-s">
                  Pay Loan: {loan.reference_number}
                </Heading>
                <Button onClick={() => setShowPaymentModal(false)} variant="secondary">
                  Cancel
                </Button>
              </Flex>

              <Grid columns="2" gap="xl" fillWidth>
                {/* Loan Summary */}
                <Card padding="xl" style={{ 
                  background: 'linear-gradient(135deg, var(--brand-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
                  border: '1px solid var(--brand-border-medium)'
                }}>
                  <Flex direction="column" gap="l">
                    <Heading variant="heading-strong-m">Payment Summary</Heading>
                    
                    <Flex direction="column" gap="m">
                      <Flex horizontal="between">
                        <Text variant="body-default-s" color="neutral-medium">Outstanding Balance</Text>
                        <Text variant="body-strong-m" color="brand-medium">
                          {formatCurrency(loan.balance_remaining)}
                        </Text>
                      </Flex>
                      
                      <Flex horizontal="between">
                        <Text variant="body-default-s" color="neutral-medium">Total Amount</Text>
                        <Text variant="body-default-s">
                          {formatCurrency(loan.total_amount)}
                        </Text>
                      </Flex>
                      
                      <Flex horizontal="between">
                        <Text variant="body-default-s" color="neutral-medium">Amount Paid</Text>
                        <Text variant="body-default-s" color="success-medium">
                          {formatCurrency(loan.amount_paid)}
                        </Text>
                      </Flex>
                    </Flex>

                    <Flex direction="column" gap="m">
                      <Text variant="body-default-s" color="neutral-medium">Payment Amount</Text>
                      <Input
                        id="payment-amount"
                        type="number"
                        placeholder="Enter amount"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        min="0.01"
                        max={loan.balance_remaining.toString()}
                        step="0.01"
                        style={{ 
                          height: '48px', 
                          fontSize: '1.1rem',
                          textAlign: 'center'
                        }}
                      />
                      <Text variant="body-default-xs" color="neutral-medium">
                        Maximum: {formatCurrency(loan.balance_remaining)}
                      </Text>
                    </Flex>

                    {paymentAmount && parseFloat(paymentAmount) > 0 && (
                      <Flex direction="column" gap="xs" style={{
                        padding: '12px',
                        background: 'var(--success-alpha-weak)',
                        borderRadius: '8px',
                        border: '1px solid var(--success-border-weak)'
                      }}>
                        <Text variant="body-strong-s" color="success-medium">
                          Payment Preview
                        </Text>
                        <Flex horizontal="between">
                          <Text variant="body-default-s">Payment Amount:</Text>
                          <Text variant="body-strong-s" color="success-medium">
                            {formatCurrency(parseFloat(paymentAmount))}
                          </Text>
                        </Flex>
                        <Flex horizontal="between">
                          <Text variant="body-default-s">Remaining Balance:</Text>
                          <Text variant="body-strong-s">
                            {formatCurrency(Math.max(0, loan.balance_remaining - parseFloat(paymentAmount)))}
                          </Text>
                        </Flex>
                      </Flex>
                    )}
                  </Flex>
                </Card>

                {/* Payment Form */}
                <Card padding="xl">
                  <Flex direction="column" gap="l">
                    <Heading variant="heading-strong-m">Payment Method</Heading>
                    <Text variant="body-default-s" color="neutral-medium">
                      Enter your payment details to complete the transaction
                    </Text>
                    <CardForm 
                      onSubmit={handlePaymentSubmit}
                      loading={paymentLoading}
                      amount={paymentAmount}
                      showTestCards={true}
                    />
                  </Flex>
                </Card>
              </Grid>
            </Flex>
          </div>
        </>
      )}
    </Flex>
  );
}
