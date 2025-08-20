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
  Spinner,
  Badge
} from "@once-ui-system/core";
import { useRouter } from "next/navigation";

interface Borrower {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  default_interest_rate?: number;
  credit_score?: number;
  status: 'active' | 'inactive';
}

interface LoanCalculation {
  principal: number;
  interestRate: number;
  termMonths: number;
  totalInterest: number;
  totalAmount: number;
  monthlyPayment: number;
}

export default function CreateLoanPage() {
  const router = useRouter();
  const [borrowers, setBorrowers] = useState<Borrower[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [calculation, setCalculation] = useState<LoanCalculation | null>(null);

  // Form state
  const [selectedBorrower, setSelectedBorrower] = useState("");
  const [loanType, setLoanType] = useState("personal");
  const [principalAmount, setPrincipalAmount] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [termMonths, setTermMonths] = useState("3");
  const [purpose, setPurpose] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    fetchBorrowers();
  }, []);

  useEffect(() => {
    // Auto-calculate when borrower is selected
    if (selectedBorrower && borrowers.length > 0) {
      const borrower = borrowers.find(b => b.id === selectedBorrower);
      if (borrower && borrower.default_interest_rate) {
        setInterestRate(borrower.default_interest_rate.toString());
      }
    }
  }, [selectedBorrower, borrowers]);

  useEffect(() => {
    // Calculate loan details when key values change
    if (principalAmount && interestRate && termMonths) {
      calculateLoan();
    }
  }, [principalAmount, interestRate, termMonths]);

  const fetchBorrowers = async () => {
    try {
      const response = await fetch('/api/admin/borrowers', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setBorrowers(data.borrowers || []);
      }
    } catch (error) {
      console.error('Error fetching borrowers:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateLoan = () => {
    const principal = parseFloat(principalAmount);
    const rate = parseFloat(interestRate) / 100;
    const months = parseInt(termMonths);

    if (isNaN(principal) || isNaN(rate) || isNaN(months) || months === 0) {
      setCalculation(null);
      return;
    }

    // Simple interest calculation
    const totalInterest = principal * rate;
    const totalAmount = principal + totalInterest;
    const monthlyPayment = totalAmount / months;

    setCalculation({
      principal,
      interestRate: rate * 100,
      termMonths: months,
      totalInterest,
      totalAmount,
      monthlyPayment
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedBorrower || !principalAmount || !interestRate || !termMonths) {
      alert('Please fill in all required fields');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/admin/loans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          borrower_id: selectedBorrower,
          loan_type: loanType,
          principal_amount: parseFloat(principalAmount),
          interest_rate: parseFloat(interestRate),
          term_months: parseInt(termMonths),
          purpose,
          notes
        }),
      });

      if (response.ok) {
        const data = await response.json();
        router.push(`/admin/loans/view/${data.loan.id}`);
      } else {
        const error = await response.json();
        alert(`Error creating loan: ${error.message}`);
      }
    } catch (error) {
      console.error('Error creating loan:', error);
      alert('Error creating loan. Please try again.');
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
        <Heading variant="display-strong-s">Create New Loan</Heading>
        <Text variant="body-default-l" color="neutral-medium">
          Set up a new loan for an existing borrower
        </Text>
      </Flex>

      <form onSubmit={handleSubmit}>
        <Flex direction="column" gap="xl">
          {/* Borrower Selection */}
          <Card padding="xl">
            <Flex direction="column" gap="l">
              <Heading variant="heading-strong-m">Borrower Information</Heading>
              
              <Flex direction="column" gap="m">
                <Text variant="body-default-s" color="neutral-medium">Select Borrower</Text>
                <select 
                  value={selectedBorrower} 
                  onChange={(e) => setSelectedBorrower(e.target.value)}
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
                  <option value="">Select a borrower</option>
                  {borrowers.map((borrower) => (
                    <option key={borrower.id} value={borrower.id}>
                      {borrower.first_name} {borrower.last_name} ({borrower.email})
                      {borrower.default_interest_rate && ` - ${borrower.default_interest_rate}% rate`}
                    </option>
                  ))}
                </select>

                {selectedBorrower && (
                  <Flex gap="m">
                    <Button 
                      href="/admin/loans/borrowers" 
                      variant="tertiary" 
                      size="s"
                    >
                      Manage Borrowers
                    </Button>
                    <Button 
                      href="/admin/loans/borrowers/create" 
                      variant="tertiary" 
                      size="s"
                    >
                      Add New Borrower
                    </Button>
                  </Flex>
                )}
              </Flex>
            </Flex>
          </Card>

          {/* Loan Details */}
          <Card padding="xl">
            <Flex direction="column" gap="l">
              <Heading variant="heading-strong-m">Loan Details</Heading>
              
              <Flex direction="column" gap="m">
                <Text variant="body-default-s" color="neutral-medium">Loan Type</Text>
                <select 
                  value={loanType} 
                  onChange={(e) => setLoanType(e.target.value)}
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
                  <option value="">Select loan type</option>
                  <option value="personal">Personal Loan</option>
                  <option value="business">Business Loan</option>
                </select>

                <Text variant="body-default-s" color="neutral-medium">Principal Amount</Text>
                <Input
                  id="principal-amount"
                  value={principalAmount}
                  onChange={(e) => setPrincipalAmount(e.target.value)}
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  required
                  style={{ textAlign: 'center' }}
                />

                <Text variant="body-default-s" color="neutral-medium">Interest Rate (%)</Text>
                <Input
                  id="interest-rate"
                  value={interestRate}
                  onChange={(e) => setInterestRate(e.target.value)}
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  placeholder="30.0"
                  required
                  style={{ textAlign: 'center' }}
                />

                <Text variant="body-default-s" color="neutral-medium">Term Length</Text>
                <select 
                  value={termMonths} 
                  onChange={(e) => setTermMonths(e.target.value)}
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
                  <option value="">Select term length</option>
                  <option value="1">1 Month</option>
                  <option value="2">2 Months</option>
                  <option value="3">3 Months</option>
                  <option value="6">6 Months</option>
                  <option value="12">12 Months</option>
                  <option value="24">24 Months</option>
                  <option value="36">36 Months</option>
                </select>

                <Text variant="body-default-s" color="neutral-medium">Purpose (Optional)</Text>
                <Input
                  id="purpose"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="e.g., Emergency expenses, Business expansion"
                  style={{ textAlign: 'center' }}
                />

                <Text variant="body-default-s" color="neutral-medium">Notes (Optional)</Text>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Additional notes about this loan"
                  rows={3}
                  style={{ textAlign: 'center' }}
                />
              </Flex>
            </Flex>
          </Card>

          {/* Loan Calculation Preview */}
          {calculation && (
            <Card padding="xl" style={{ 
              background: 'linear-gradient(135deg, var(--brand-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
              border: '1px solid var(--brand-border-medium)'
            }}>
              <Flex direction="column" gap="l">
                <Flex horizontal="between" vertical="center">
                  <Heading variant="heading-strong-m">Loan Calculation</Heading>
                  <Badge background="brand-alpha-weak" color="brand-medium">
                    Simple Interest
                  </Badge>
                </Flex>
                
                <Flex direction="column" gap="m">
                  <Flex horizontal="between">
                    <Text variant="body-default-m">Principal Amount:</Text>
                    <Text variant="body-strong-m">{formatCurrency(calculation.principal)}</Text>
                  </Flex>
                  
                  <Flex horizontal="between">
                    <Text variant="body-default-m">Interest Rate:</Text>
                    <Text variant="body-strong-m">{calculation.interestRate}%</Text>
                  </Flex>
                  
                  <Flex horizontal="between">
                    <Text variant="body-default-m">Term:</Text>
                    <Text variant="body-strong-m">{calculation.termMonths} months</Text>
                  </Flex>
                  
                  <div style={{ height: '1px', background: 'var(--neutral-border-weak)', margin: '8px 0' }} />
                  
                  <Flex horizontal="between">
                    <Text variant="body-default-m">Total Interest:</Text>
                    <Text variant="body-strong-m" color="brand-medium">
                      {formatCurrency(calculation.totalInterest)}
                    </Text>
                  </Flex>
                  
                  <Flex horizontal="between">
                    <Text variant="body-strong-m">Total Amount:</Text>
                    <Text variant="heading-strong-s" color="brand-medium">
                      {formatCurrency(calculation.totalAmount)}
                    </Text>
                  </Flex>
                  
                  <Flex horizontal="between">
                    <Text variant="body-strong-m">Monthly Payment:</Text>
                    <Text variant="heading-strong-s" color="success-medium">
                      {formatCurrency(calculation.monthlyPayment)}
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
              disabled={!selectedBorrower || !principalAmount || !interestRate}
            >
              Create Loan
            </Button>
          </Flex>
        </Flex>
      </form>
    </Flex>
  );
}
