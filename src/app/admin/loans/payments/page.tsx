"use client";

import { useState, useEffect } from "react";
import { 
  Flex, 
  Heading, 
  Text, 
  Button, 
  Card, 
  Input,
  Textarea,
  Badge,
  Spinner
} from "@once-ui-system/core";
import { useRouter, useSearchParams } from "next/navigation";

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
}

export default function RecordPaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedLoanId = searchParams?.get('loan');

  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [selectedLoan, setSelectedLoan] = useState(preselectedLoanId || "");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("wallet");
  const [notes, setNotes] = useState("");

  const selectedLoanData = loans.find(loan => loan.id === selectedLoan);

  useEffect(() => {
    fetchActiveLoans();
  }, []);

  const fetchActiveLoans = async () => {
    try {
      const response = await fetch('/api/admin/loans?status=active', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setLoans(data.loans || []);
        
        // If preselected loan exists, set it
        if (preselectedLoanId && data.loans?.length > 0) {
          const preselectedLoan = data.loans.find((loan: Loan) => loan.id === preselectedLoanId);
          if (preselectedLoan) {
            setSelectedLoan(preselectedLoanId);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching loans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedLoan || !paymentAmount) {
      alert('Please fill in all required fields');
      return;
    }

    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid payment amount');
      return;
    }

    if (selectedLoanData && amount > selectedLoanData.balance_remaining) {
      const overpayment = amount - selectedLoanData.balance_remaining;
      if (!confirm(`Payment amount exceeds remaining balance by $${overpayment.toFixed(2)}. Continue?`)) {
        return;
      }
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/admin/loans/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          loan_id: selectedLoan,
          payment_amount: amount,
          payment_method: paymentMethod,
          notes
        }),
      });

      if (response.ok) {
        const data = await response.json();
        router.push(`/admin/loans/view/${selectedLoan}?payment_recorded=true`);
      } else {
        const error = await response.json();
        alert(`Error recording payment: ${error.message}`);
      }
    } catch (error) {
      console.error('Error recording payment:', error);
      alert('Error recording payment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const calculateNewBalance = () => {
    if (!selectedLoanData || !paymentAmount) return null;
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount)) return null;
    return Math.max(0, selectedLoanData.balance_remaining - amount);
  };

  const getPaymentStatus = () => {
    if (!selectedLoanData || !paymentAmount) return null;
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount)) return null;
    
    const newBalance = calculateNewBalance();
    if (newBalance === 0) return 'Loan will be fully paid';
    if (amount > selectedLoanData.balance_remaining) return 'Overpayment';
    return 'Partial payment';
  };

  if (loading) {
    return (
      <Flex fillWidth paddingY="128" horizontal="center">
        <Spinner />
      </Flex>
    );
  }

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl" style={{ maxWidth: '800px' }}>
      {/* Header */}
      <Flex direction="column" gap="xs">
        <Heading variant="display-strong-s">Record Loan Payment</Heading>
        <Text variant="body-default-l" color="neutral-medium">
          Process a payment for an active loan
        </Text>
      </Flex>

      <form onSubmit={handleSubmit}>
        <Flex direction="column" gap="xl">
          {/* Loan Selection */}
          <Card padding="xl">
            <Flex direction="column" gap="l">
              <Heading variant="heading-strong-m">Select Loan</Heading>
              
              <Text variant="body-default-s" color="neutral-medium">Active Loan</Text>
              <select 
                value={selectedLoan} 
                onChange={(e) => setSelectedLoan(e.target.value)}
                style={{
                  padding: '0.75rem',
                  border: '1px solid var(--neutral-border-medium)',
                  borderRadius: 'var(--radius-s)',
                  background: 'var(--neutral-background-weak)',
                  color: 'var(--neutral-text-strong)',
                  width: '100%',
                  textAlign: 'center',
                  appearance: 'none',
                  cursor: 'pointer',
                  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                  backgroundPosition: 'right 0.5rem center',
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '1.5em 1.5em',
                  paddingRight: '2.5rem'
                }}
                required
              >
                <option value="">Choose a loan</option>
                {loans.map((loan) => (
                  <option key={loan.id} value={loan.id}>
                    {loan.reference_number} - {loan.borrower.first_name} {loan.borrower.last_name} 
                    (${loan.balance_remaining.toFixed(2)} remaining)
                  </option>
                ))}
              </select>

              {selectedLoanData && (
                <Card padding="m" style={{ border: '1px solid var(--neutral-border-weak)' }}>
                  <Flex direction="column" gap="s">
                    <Text variant="body-strong-s">
                      {selectedLoanData.borrower.first_name} {selectedLoanData.borrower.last_name}
                    </Text>
                    <Flex gap="xl" wrap>
                      <Flex direction="column" gap="xs">
                        <Text variant="body-default-xs" color="neutral-medium">Original Amount</Text>
                        <Text variant="body-default-s">{formatCurrency(selectedLoanData.principal_amount)}</Text>
                      </Flex>
                      <Flex direction="column" gap="xs">
                        <Text variant="body-default-xs" color="neutral-medium">Total Due</Text>
                        <Text variant="body-default-s">{formatCurrency(selectedLoanData.total_amount)}</Text>
                      </Flex>
                      <Flex direction="column" gap="xs">
                        <Text variant="body-default-xs" color="neutral-medium">Paid So Far</Text>
                        <Text variant="body-default-s" color="success-medium">
                          {formatCurrency(selectedLoanData.amount_paid)}
                        </Text>
                      </Flex>
                      <Flex direction="column" gap="xs">
                        <Text variant="body-default-xs" color="neutral-medium">Balance Remaining</Text>
                        <Text variant="body-strong-s" color="warning-medium">
                          {formatCurrency(selectedLoanData.balance_remaining)}
                        </Text>
                      </Flex>
                    </Flex>
                  </Flex>
                </Card>
              )}
            </Flex>
          </Card>

          {/* Payment Details */}
          <Card padding="xl">
            <Flex direction="column" gap="l">
              <Heading variant="heading-strong-m">Payment Details</Heading>
              
              <Flex direction="column" gap="m">
                <Text variant="body-default-s" color="neutral-medium">Payment Amount ($)</Text>
                <Input
                  id="paymentAmount"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  required
                  style={{ textAlign: 'center' }}
                />

                <Text variant="body-default-s" color="neutral-medium">Payment Method</Text>
                <select 
                  value={paymentMethod} 
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  style={{
                    padding: '0.75rem',
                    border: '1px solid var(--neutral-border-medium)',
                    borderRadius: 'var(--radius-s)',
                    background: 'var(--neutral-background-weak)',
                    color: 'var(--neutral-text-strong)',
                    width: '100%',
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
                  <option value="">Select payment method</option>
                  <option value="wallet">Wallet Transfer</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cash">Cash</option>
                  <option value="mobile_money">Mobile Money</option>
                  <option value="other">Other</option>
                </select>

                <Text variant="body-default-s" color="neutral-medium">Notes (Optional)</Text>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any notes about this payment..."
                  rows={3}
                  style={{ textAlign: 'center' }}
                />
              </Flex>
            </Flex>
          </Card>

          {/* Payment Preview */}
          {selectedLoanData && paymentAmount && calculateNewBalance() !== null && (
            <Card padding="xl" style={{ 
              background: 'linear-gradient(135deg, var(--success-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
              border: '1px solid var(--success-border-medium)'
            }}>
              <Flex direction="column" gap="l">
                <Flex horizontal="between" vertical="center">
                  <Heading variant="heading-strong-m">Payment Preview</Heading>
                  <Badge 
                    background="success-alpha-weak" 
                    color="success-medium"
                  >
                    {getPaymentStatus()}
                  </Badge>
                </Flex>
                
                <Flex direction="column" gap="m">
                  <Flex horizontal="between">
                    <Text variant="body-default-m">Payment Amount:</Text>
                    <Text variant="body-strong-m">{formatCurrency(parseFloat(paymentAmount))}</Text>
                  </Flex>
                  
                  <Flex horizontal="between">
                    <Text variant="body-default-m">Current Balance:</Text>
                    <Text variant="body-strong-m">{formatCurrency(selectedLoanData.balance_remaining)}</Text>
                  </Flex>
                  
                  <div style={{ height: '1px', background: 'var(--neutral-border-weak)', margin: '8px 0' }} />
                  
                  <Flex horizontal="between">
                    <Text variant="body-strong-m">New Balance:</Text>
                    <Text variant="heading-strong-s" color="success-medium">
                      {formatCurrency(calculateNewBalance()!)}
                    </Text>
                  </Flex>
                </Flex>
              </Flex>
            </Card>
          )}

          {/* Actions */}
          <Flex gap="m" horizontal="end">
            <Button
              onClick={() => router.back()}
              variant="secondary"
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              disabled={!selectedLoan || !paymentAmount}
            >
              Record Payment
            </Button>
          </Flex>
        </Flex>
      </form>
    </Flex>
  );
}
