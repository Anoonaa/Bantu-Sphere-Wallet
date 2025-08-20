// Simple in-memory mock database for loan system
// This will persist during the session and doesn't require any external database

export interface MockBorrower {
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

export interface MockLoan {
  id: string;
  borrower_id: string;
  loan_type_id: string;
  reference_number: string;
  principal_amount: number;
  interest_rate: number;
  term_months: number;
  total_interest: number;
  total_amount: number;
  monthly_payment: number;
  amount_paid: number;
  balance_remaining: number;
  status: 'pending' | 'approved' | 'active' | 'completed' | 'defaulted';
  disbursement_date?: string;
  due_date: string;
  next_payment_date?: string;
  purpose: string;
  collateral_description?: string;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
}

// In-memory storage
const mockBorrowers: Record<string, MockBorrower> = {};
const mockLoans: Record<string, MockLoan> = {};

// Initialize with existing demo data
function initializeMockData() {
  // Demo borrowers
  mockBorrowers['borrower_1'] = {
    id: 'borrower_1',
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

  mockBorrowers['borrower_2'] = {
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

  // Demo loans
  const loan1Details = calculateLoanDetails(5000, 30, 3);
  mockLoans['loan_1'] = {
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
    amount_paid: 2166.66,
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
  mockLoans['loan_2'] = {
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
}

// Helper functions
function calculateLoanDetails(principal: number, interestRate: number, termMonths: number) {
  const totalInterest = principal * (interestRate / 100);
  const totalAmount = principal + totalInterest;
  const monthlyPayment = totalAmount / termMonths;

  return {
    totalInterest: Math.round(totalInterest * 100) / 100,
    totalAmount: Math.round(totalAmount * 100) / 100,
    monthlyPayment: Math.round(monthlyPayment * 100) / 100
  };
}

function generateLoanReference(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `LN-${timestamp}-${random}`.toUpperCase();
}

// Initialize on first load
let initialized = false;
if (!initialized) {
  initializeMockData();
  initialized = true;
}

// Export functions for the API
export const mockDB = {
  // Borrower operations
  getAllBorrowers: (): MockBorrower[] => {
    return Object.values(mockBorrowers);
  },
  
  getBorrowerById: (id: string): MockBorrower | null => {
    return mockBorrowers[id] || null;
  },
  
  createBorrower: (data: Omit<MockBorrower, 'id' | 'created_at' | 'updated_at'>): MockBorrower => {
    // Count existing borrowers that are not demo borrowers
    const existingBorrowers = Object.values(mockBorrowers);
    const newBorrowers = existingBorrowers.filter(b => !['borrower_1', 'borrower_2'].includes(b.id));
    
    // Limit to 3 new borrowers (plus the 2 demo borrowers = 5 total max)
    if (newBorrowers.length >= 3) {
      throw new Error('Maximum of 3 new borrowers allowed. Please contact administrator for more capacity.');
    }
    
    const id = `borrower_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const borrower: MockBorrower = {
      id,
      ...data,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    mockBorrowers[id] = borrower;
    return borrower;
  },
  
  // Loan operations
  getAllLoans: (): (MockLoan & { borrower: MockBorrower })[] => {
    return Object.values(mockLoans).map(loan => ({
      ...loan,
      borrower: mockBorrowers[loan.borrower_id]
    })).filter(loan => loan.borrower); // Only return loans with valid borrowers
  },
  
  getLoanById: (id: string): MockLoan | null => {
    return mockLoans[id] || null;
  },
  
  createLoan: (data: {
    borrower_id: string;
    loan_type_id: string;
    principal_amount: number;
    interest_rate: number;
    term_months: number;
    purpose: string;
    collateral_description?: string;
    admin_notes?: string;
  }): MockLoan => {
    const loanDetails = calculateLoanDetails(
      data.principal_amount,
      data.interest_rate,
      data.term_months
    );
    
    const id = `loan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const loan: MockLoan = {
      id,
      reference_number: generateLoanReference(),
      total_interest: loanDetails.totalInterest,
      total_amount: loanDetails.totalAmount,
      monthly_payment: loanDetails.monthlyPayment,
      amount_paid: 0,
      balance_remaining: loanDetails.totalAmount,
      status: 'pending',
      due_date: new Date(Date.now() + (data.term_months * 30 * 24 * 60 * 60 * 1000)).toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...data
    };
    
    mockLoans[id] = loan;
    return loan;
  },
  
  getLoansForBorrower: (borrowerId: string): MockLoan[] => {
    return Object.values(mockLoans).filter(loan => loan.borrower_id === borrowerId);
  }
};
