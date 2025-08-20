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
  const [borrowerMode, setBorrowerMode] = useState<"existing" | "new">("existing");
  const [selectedBorrower, setSelectedBorrower] = useState("");
  const [loanType, setLoanType] = useState("personal");
  const [principalAmount, setPrincipalAmount] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [termMonths, setTermMonths] = useState("3");
  const [purpose, setPurpose] = useState("");

  // New borrower form state
  const [newBorrowerData, setNewBorrowerData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    address: "",
    id_number: "",
    employment_status: "employed" as "employed" | "self_employed" | "unemployed" | "business_owner",
    monthly_income: "",
    credit_score: "",
    default_interest_rate: ""
  });
  const [notes, setNotes] = useState("");

  useEffect(() => {
    fetchBorrowers();
  }, []);

  useEffect(() => {
    // Auto-calculate when borrower is selected
    if (borrowerMode === "existing" && selectedBorrower && borrowers.length > 0) {
      const borrower = borrowers.find(b => b.id === selectedBorrower);
      if (borrower && borrower.default_interest_rate) {
        setInterestRate(borrower.default_interest_rate.toString());
      }
    } else if (borrowerMode === "new" && newBorrowerData.default_interest_rate) {
      setInterestRate(newBorrowerData.default_interest_rate);
    }
  }, [borrowerMode, selectedBorrower, borrowers, newBorrowerData.default_interest_rate]);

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

  const createNewBorrower = async () => {
    const response = await fetch('/api/admin/borrowers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        first_name: newBorrowerData.first_name,
        last_name: newBorrowerData.last_name,
        email: newBorrowerData.email,
        phone: newBorrowerData.phone,
        address: newBorrowerData.address,
        id_number: newBorrowerData.id_number,
        employment_status: newBorrowerData.employment_status,
        monthly_income: parseFloat(newBorrowerData.monthly_income) || 0,
        credit_score: parseInt(newBorrowerData.credit_score) || undefined,
        default_interest_rate: parseFloat(newBorrowerData.default_interest_rate) || undefined,
        status: 'active'
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to create borrower');
    }

    const data = await response.json();
    return data.borrower.id;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields based on mode
    if (borrowerMode === "existing" && !selectedBorrower) {
      alert('Please select a borrower');
      return;
    }
    
    if (borrowerMode === "new") {
      if (!newBorrowerData.first_name || !newBorrowerData.last_name || !newBorrowerData.email || !newBorrowerData.phone || !newBorrowerData.address || !newBorrowerData.id_number) {
        alert('Please fill in all required borrower fields (name, email, phone, address, and ID number)');
        return;
      }
    }
    
    if (!principalAmount || !interestRate || !termMonths) {
      alert('Please fill in all required loan fields');
      return;
    }

    setSubmitting(true);

    try {
      let borrowerId = selectedBorrower;
      
      // Create new borrower if needed
      if (borrowerMode === "new") {
        borrowerId = await createNewBorrower();
      }

      const response = await fetch('/api/admin/loans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          borrower_id: borrowerId,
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
          Set up a new loan for an existing borrower or create a new borrower
        </Text>
      </Flex>

      <form onSubmit={handleSubmit}>
        <Flex direction="column" gap="xl">
          {/* Borrower Selection */}
          <Card padding="xl">
            <Flex direction="column" gap="l">
              <Heading variant="heading-strong-m">Borrower Information</Heading>
              
              {/* Borrower Mode Toggle */}
              <Flex direction="column" gap="m">
                <Text variant="body-default-s" color="neutral-medium">Borrower Options</Text>
                <Flex gap="s">
                  <Button
                    variant={borrowerMode === 'existing' ? 'primary' : 'secondary'}
                    size="s"
                    onClick={() => setBorrowerMode('existing')}
                    style={{ flex: 1 }}
                  >
                    Select Existing
                  </Button>
                  <Button
                    variant={borrowerMode === 'new' ? 'primary' : 'secondary'}
                    size="s"
                    onClick={() => setBorrowerMode('new')}
                    style={{ flex: 1 }}
                  >
                    Create New
                  </Button>
                </Flex>
              </Flex>

              {borrowerMode === 'existing' ? (
                /* Existing Borrower Selection */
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
                    required={borrowerMode === 'existing'}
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
                    <Button 
                      href="/admin/loans/borrowers" 
                      variant="tertiary" 
                      size="s"
                    >
                      Manage Borrowers
                    </Button>
                  )}
                </Flex>
              ) : (
                /* New Borrower Form */
                <Flex direction="column" gap="l">
                  <Text variant="body-default-s" color="neutral-medium">Create New Borrower</Text>
                  
                  {/* Personal Information */}
                  <Flex direction="column" gap="m">
                    <Text variant="body-default-xs" color="neutral-strong">Personal Information</Text>
                    <Flex direction="row" gap="m">
                      <Flex direction="column" gap="xs" style={{ flex: 1 }}>
                        <Text variant="body-default-xs" color="neutral-medium">First Name *</Text>
                        <Input
                          id="new-borrower-first-name"
                          value={newBorrowerData.first_name}
                          onChange={(e) => setNewBorrowerData(prev => ({ ...prev, first_name: e.target.value }))}
                          placeholder="Enter first name"
                          required={borrowerMode === 'new'}
                        />
                      </Flex>
                      <Flex direction="column" gap="xs" style={{ flex: 1 }}>
                        <Text variant="body-default-xs" color="neutral-medium">Last Name *</Text>
                        <Input
                          id="new-borrower-last-name"
                          value={newBorrowerData.last_name}
                          onChange={(e) => setNewBorrowerData(prev => ({ ...prev, last_name: e.target.value }))}
                          placeholder="Enter last name"
                          required={borrowerMode === 'new'}
                        />
                      </Flex>
                    </Flex>
                    
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-xs" color="neutral-medium">Email *</Text>
                      <Input
                        id="new-borrower-email"
                        type="email"
                        value={newBorrowerData.email}
                        onChange={(e) => setNewBorrowerData(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="Enter email address"
                        required={borrowerMode === 'new'}
                      />
                    </Flex>
                    
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-xs" color="neutral-medium">Phone *</Text>
                      <Input
                        id="new-borrower-phone"
                        type="tel"
                        value={newBorrowerData.phone}
                        onChange={(e) => setNewBorrowerData(prev => ({ ...prev, phone: e.target.value }))}
                        placeholder="Enter phone number"
                        required={borrowerMode === 'new'}
                      />
                    </Flex>
                    
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-xs" color="neutral-medium">Address *</Text>
                      <Input
                        id="new-borrower-address"
                        value={newBorrowerData.address}
                        onChange={(e) => setNewBorrowerData(prev => ({ ...prev, address: e.target.value }))}
                        placeholder="Enter full address"
                        required={borrowerMode === 'new'}
                      />
                    </Flex>
                    
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-xs" color="neutral-medium">ID Number *</Text>
                      <Input
                        id="new-borrower-id-number"
                        value={newBorrowerData.id_number}
                        onChange={(e) => setNewBorrowerData(prev => ({ ...prev, id_number: e.target.value }))}
                        placeholder="Enter ID number"
                        required={borrowerMode === 'new'}
                      />
                    </Flex>
                  </Flex>

                  {/* Financial Information */}
                  <Flex direction="column" gap="m">
                    <Text variant="body-default-xs" color="neutral-strong">Financial Information</Text>
                    <Flex direction="row" gap="m">
                      <Flex direction="column" gap="xs" style={{ flex: 1 }}>
                        <Text variant="body-default-xs" color="neutral-medium">Monthly Income</Text>
                        <Input
                          id="new-borrower-monthly-income"
                          type="number"
                          step="0.01"
                          min="0"
                          value={newBorrowerData.monthly_income}
                          onChange={(e) => setNewBorrowerData(prev => ({ ...prev, monthly_income: e.target.value }))}
                          placeholder="0.00"
                        />
                      </Flex>
                      <Flex direction="column" gap="xs" style={{ flex: 1 }}>
                        <Text variant="body-default-xs" color="neutral-medium">Credit Score</Text>
                        <Input
                          id="new-borrower-credit-score"
                          type="number"
                          min="300"
                          max="850"
                          value={newBorrowerData.credit_score}
                          onChange={(e) => setNewBorrowerData(prev => ({ ...prev, credit_score: e.target.value }))}
                          placeholder="Credit score"
                        />
                      </Flex>
                    </Flex>
                    
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-xs" color="neutral-medium">Employment Status</Text>
                      <select 
                        value={newBorrowerData.employment_status} 
                        onChange={(e) => setNewBorrowerData(prev => ({ ...prev, employment_status: e.target.value as "employed" | "self_employed" | "unemployed" | "business_owner" }))}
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
                        <option value="">Select employment status</option>
                        <option value="employed">Employed</option>
                        <option value="self-employed">Self-Employed</option>
                        <option value="unemployed">Unemployed</option>
                        <option value="retired">Retired</option>
                        <option value="student">Student</option>
                      </select>
                    </Flex>
                    
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-xs" color="neutral-medium">Default Interest Rate (%)</Text>
                      <Input
                        id="new-borrower-interest-rate"
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        value={newBorrowerData.default_interest_rate}
                        onChange={(e) => setNewBorrowerData(prev => ({ ...prev, default_interest_rate: e.target.value }))}
                        placeholder="Enter default rate"
                      />
                    </Flex>
                  </Flex>
                </Flex>
              )}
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
              disabled={
                (borrowerMode === 'existing' && !selectedBorrower) ||
                (borrowerMode === 'new' && (!newBorrowerData.first_name || !newBorrowerData.last_name || !newBorrowerData.email || !newBorrowerData.phone || !newBorrowerData.address || !newBorrowerData.id_number)) ||
                !principalAmount || !interestRate
              }
            >
              Create Loan
            </Button>
          </Flex>
        </Flex>
      </form>
    </Flex>
  );
}
