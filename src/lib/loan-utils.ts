// Loan Management Database Models and Utilities

export interface Borrower {
  id: string;
  user_id?: string; // Links to existing users table if borrower has wallet account
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  id_number: string;
  employment_status: 'employed' | 'self_employed' | 'unemployed' | 'business_owner';
  monthly_income: number;
  credit_score?: number;
  default_interest_rate?: number; // Custom rate for this borrower
  status: 'active' | 'suspended' | 'blacklisted';
  created_at: string;
  updated_at: string;
}

export interface LoanType {
  id: string;
  name: string;
  description: string;
  default_interest_rate: number; // Percentage (e.g., 30 for 30%)
  min_amount: number;
  max_amount: number;
  min_term_months: number;
  max_term_months: number;
  type: 'personal' | 'business';
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export interface Loan {
  id: string;
  borrower_id: string;
  loan_type_id: string;
  reference_number: string;
  principal_amount: number;
  interest_rate: number; // Custom rate for this specific loan
  term_months: number;
  total_interest: number; // Calculated: principal × (interest_rate / 100)
  total_amount: number; // principal + total_interest
  monthly_payment: number; // total_amount / term_months
  amount_paid: number;
  balance_remaining: number;
  status: 'pending' | 'approved' | 'active' | 'completed' | 'defaulted' | 'cancelled';
  disbursement_date?: string;
  due_date: string; // Final payment due date
  next_payment_date?: string;
  collateral_description?: string;
  purpose: string;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface LoanPayment {
  id: string;
  loan_id: string;
  payment_amount: number;
  payment_date: string;
  payment_method: 'wallet' | 'bank_transfer' | 'cash' | 'mobile_money';
  transaction_id?: string; // Links to wallet transactions if paid via wallet
  payment_type: 'regular' | 'early' | 'partial' | 'full_payoff';
  admin_id?: string; // Which admin recorded the payment
  notes?: string;
  created_at: string;
}

export interface LoanSchedule {
  id: string;
  loan_id: string;
  installment_number: number;
  due_date: string;
  amount_due: number;
  amount_paid: number;
  status: 'pending' | 'paid' | 'overdue' | 'partial';
  paid_date?: string;
  days_overdue: number;
  created_at: string;
}

// Demo data storage for loan system
const demoBorrowers: Record<string, Borrower> = {};
const demoLoans: Record<string, Loan> = {};
const demoLoanPayments: Record<string, LoanPayment[]> = {};
const demoLoanTypes: LoanType[] = [
  {
    id: 'lt_1',
    name: 'Personal Loan',
    description: 'Quick personal loans for individual needs',
    default_interest_rate: 25,
    min_amount: 100,
    max_amount: 10000,
    min_term_months: 1,
    max_term_months: 12,
    type: 'personal',
    status: 'active',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'lt_2',
    name: 'Business Loan',
    description: 'Capital for business expansion and operations',
    default_interest_rate: 20,
    min_amount: 1000,
    max_amount: 50000,
    min_term_months: 3,
    max_term_months: 24,
    type: 'business',
    status: 'active',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

/**
 * Calculate loan details based on principal, interest rate, and term
 */
export function calculateLoanDetails(principal: number, interestRate: number, termMonths: number) {
  const totalInterest = principal * (interestRate / 100);
  const totalAmount = principal + totalInterest;
  const monthlyPayment = totalAmount / termMonths;

  return {
    totalInterest: Math.round(totalInterest * 100) / 100,
    totalAmount: Math.round(totalAmount * 100) / 100,
    monthlyPayment: Math.round(monthlyPayment * 100) / 100
  };
}

/**
 * Generate loan reference number
 */
export function generateLoanReference(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `LN-${timestamp}-${random}`.toUpperCase();
}

/**
 * Check if a user is a borrower (has loans)
 */
export function isBorrower(userId: string): boolean {
  return Object.values(demoBorrowers).some(borrower => borrower.user_id === userId);
}

/**
 * Get borrower by user ID
 */
export function getBorrowerByUserId(userId: string): Borrower | null {
  return Object.values(demoBorrowers).find(borrower => borrower.user_id === userId) || null;
}

/**
 * Get loans for a borrower
 */
export function getBorrowerLoans(borrowerId: string): Loan[] {
  return Object.values(demoLoans).filter(loan => loan.borrower_id === borrowerId);
}

/**
 * Get all loan payments for a loan
 */
export function getLoanPayments(loanId: string): LoanPayment[] {
  return demoLoanPayments[loanId] || [];
}

/**
 * Calculate days overdue for a loan
 */
export function calculateDaysOverdue(dueDate: string): number {
  const due = new Date(dueDate);
  const now = new Date();
  const diffTime = now.getTime() - due.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
}

/**
 * Get loan types
 */
export function getLoanTypes(): LoanType[] {
  return demoLoanTypes;
}

/**
 * Initialize demo loan data
 */
export function initializeDemoLoanData() {
  // Create sample borrowers
  const borrower1: Borrower = {
    id: 'borrower_1',
    user_id: 'demo-user-1', // Could link to existing wallet user
    first_name: 'John',
    last_name: 'Mwangi',
    email: 'john.mwangi@example.com',
    phone: '+254712345678',
    address: '123 Nairobi Road, Kenya',
    id_number: '12345678',
    employment_status: 'employed',
    monthly_income: 50000,
    credit_score: 750,
    status: 'active',
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString()
  };

  const borrower2: Borrower = {
    id: 'borrower_2',
    first_name: 'Sarah',
    last_name: 'Ochieng',
    email: 'sarah.ochieng@example.com',
    phone: '+254723456789',
    address: '456 Mombasa Street, Kenya',
    id_number: '87654321',
    employment_status: 'business_owner',
    monthly_income: 75000,
    credit_score: 680,
    status: 'active',
    created_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString()
  };

  demoBorrowers['borrower_1'] = borrower1;
  demoBorrowers['borrower_2'] = borrower2;

  // Create sample loans
  const loan1Details = calculateLoanDetails(5000, 30, 3);
  const loan1: Loan = {
    id: 'loan_1',
    borrower_id: 'borrower_1',
    loan_type_id: 'lt_1',
    reference_number: 'LN-001-2025',
    principal_amount: 5000,
    interest_rate: 30,
    term_months: 3,
    total_interest: loan1Details.totalInterest,
    total_amount: loan1Details.totalAmount,
    monthly_payment: loan1Details.monthlyPayment,
    amount_paid: 2166.66, // One payment made
    balance_remaining: loan1Details.totalAmount - 2166.66,
    status: 'active',
    disbursement_date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    due_date: new Date(Date.now() + 75 * 24 * 60 * 60 * 1000).toISOString(),
    next_payment_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
    purpose: 'Medical expenses',
    admin_notes: 'Good payment history',
    created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString()
  };

  const loan2Details = calculateLoanDetails(15000, 25, 6);
  const loan2: Loan = {
    id: 'loan_2',
    borrower_id: 'borrower_2',
    loan_type_id: 'lt_2',
    reference_number: 'LN-002-2025',
    principal_amount: 15000,
    interest_rate: 25,
    term_months: 6,
    total_interest: loan2Details.totalInterest,
    total_amount: loan2Details.totalAmount,
    monthly_payment: loan2Details.monthlyPayment,
    amount_paid: 0,
    balance_remaining: loan2Details.totalAmount,
    status: 'approved',
    due_date: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
    purpose: 'Business expansion',
    admin_notes: 'Pending disbursement',
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString()
  };

  demoLoans['loan_1'] = loan1;
  demoLoans['loan_2'] = loan2;

  // Create sample payments
  demoLoanPayments['loan_1'] = [
    {
      id: 'payment_1',
      loan_id: 'loan_1',
      payment_amount: 2166.66,
      payment_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      payment_method: 'wallet',
      payment_type: 'regular',
      admin_id: 'admin_1',
      notes: 'First installment payment',
      created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];
}

export {
  demoBorrowers,
  demoLoans,
  demoLoanPayments,
  demoLoanTypes
};
