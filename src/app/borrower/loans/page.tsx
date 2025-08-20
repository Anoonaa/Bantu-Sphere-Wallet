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
  Input,
  Grid
} from "@once-ui-system/core";
import CardForm from "../../../components/CardForm";
import { CardData } from "../../../types";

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
  
  // Payment states
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);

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

  const handlePaymentClick = (loan: Loan) => {
    setSelectedLoan(loan);
    setPaymentAmount("");
    setShowPaymentModal(true);
  };

  const handlePaymentSubmit = async (cardData: CardData) => {
    if (!selectedLoan || !paymentAmount) {
      alert('Please enter a payment amount');
      return;
    }

    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid payment amount');
      return;
    }

    if (amount > selectedLoan.balance_remaining) {
      if (!confirm(`Payment amount exceeds remaining balance by $${(amount - selectedLoan.balance_remaining).toFixed(2)}. Continue?`)) {
        return;
      }
    }

    setPaymentLoading(true);

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In a real app, this would call a payment API
      const response = await fetch('/api/borrower/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          loan_id: selectedLoan.id,
          payment_amount: amount,
          payment_method: 'card',
          card_data: cardData
        }),
      });

      if (response.ok) {
        alert(`✅ Successfully paid $${amount.toFixed(2)} towards your loan!`);
        setShowPaymentModal(false);
        setSelectedLoan(null);
        setPaymentAmount("");
        // Refresh loans data
        fetchBorrowerLoans(userEmail);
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

                {/* Payment Actions */}
                <Flex gap="m">
                  {loan.status === 'active' && loan.balance_remaining > 0 && (
                    <Button 
                      variant="primary" 
                      size="s"
                      onClick={() => handlePaymentClick(loan)}
                    >
                      Make Payment
                    </Button>
                  )}
                  <Button 
                    href={`/borrower/loans/${loan.id}`}
                    variant="tertiary" 
                    size="s"
                  >
                    View Details
                  </Button>
                </Flex>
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

      {/* Payment Modal */}
      {showPaymentModal && selectedLoan && (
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
                  Pay Loan: {selectedLoan.reference_number}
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
                    <Heading variant="heading-strong-m">Loan Summary</Heading>
                    
                    <Flex direction="column" gap="m">
                      <Flex horizontal="between">
                        <Text variant="body-default-s" color="neutral-medium">Outstanding Balance</Text>
                        <Text variant="body-strong-m" color="brand-medium">
                          {formatCurrency(selectedLoan.balance_remaining)}
                        </Text>
                      </Flex>
                      
                      <Flex horizontal="between">
                        <Text variant="body-default-s" color="neutral-medium">Total Amount</Text>
                        <Text variant="body-default-s">
                          {formatCurrency(selectedLoan.total_amount)}
                        </Text>
                      </Flex>
                      
                      <Flex horizontal="between">
                        <Text variant="body-default-s" color="neutral-medium">Amount Paid</Text>
                        <Text variant="body-default-s" color="success-medium">
                          {formatCurrency(selectedLoan.amount_paid)}
                        </Text>
                      </Flex>

                      <Flex horizontal="between">
                        <Text variant="body-default-s" color="neutral-medium">Interest Rate</Text>
                        <Text variant="body-default-s">
                          {selectedLoan.interest_rate}%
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
                        max={selectedLoan.balance_remaining.toString()}
                        step="0.01"
                        style={{ 
                          height: '48px', 
                          fontSize: '1.1rem',
                          textAlign: 'center'
                        }}
                      />
                      <Text variant="body-default-xs" color="neutral-medium">
                        Maximum: {formatCurrency(selectedLoan.balance_remaining)}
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
                            {formatCurrency(Math.max(0, selectedLoan.balance_remaining - parseFloat(paymentAmount)))}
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
