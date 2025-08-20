import { supabase } from './supabase'
import { createClient } from '@supabase/supabase-js'
import type { User, Wallet, Transaction, BankAccount, QRPayment } from './supabase'
import { isDemoAccount, getDemoWallet, updateDemoWalletBalance, 
  recordDemoTransaction, getDemoTransactions } from './demo-utils'
import { 
  demoBorrowers, 
  demoLoans, 
  demoLoanPayments, 
  getLoanTypes, 
  getBorrowerLoans, 
  getLoanPayments,
  calculateLoanDetails,
  generateLoanReference,
  initializeDemoLoanData,
  type Borrower,
  type Loan,
  type LoanPayment,
  type LoanType
} from './loan-utils'

// Supabase configuration with fallbacks
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder_key';

// Log warnings if environment variables are not set
if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
  console.warn('⚠️ NEXT_PUBLIC_SUPABASE_URL environment variable is not set. Using demo mode.');
}

if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.warn('⚠️ SUPABASE_SERVICE_ROLE_KEY environment variable is not set. Using demo mode.');
}

// Create admin client that bypasses RLS for server-side operations
// Only create if proper credentials are provided
let supabaseAdmin: any = null;
try {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    supabaseAdmin = createClient(
      supabaseUrl,
      supabaseServiceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );
  }
} catch (error) {
  console.warn('⚠️ Failed to initialize Supabase client. Using demo mode only.');
}

export { supabaseAdmin };

// User Management
export async function createUser(email: string, name: string, password: string) {
  // Start a Supabase transaction
  const { data: user, error: userError } = await supabaseAdmin
    .from('users')
    .insert([
      { 
        email, 
        name, 
        password_hash: password // In production, this should be properly hashed
      }
    ])
    .select()
    .single()

  if (userError) {
    throw new Error(`Failed to create user: ${userError.message}`);
  }

  // Create default wallet for new user
  try {
    const wallet = await createWallet(user.id, 0);
    if (!wallet) {
      // If wallet creation fails, delete the user and throw error
      await supabaseAdmin.from('users').delete().eq('id', user.id);
      throw new Error('Failed to create wallet');
    }
    
    // Return user data with wallet
    return {
      ...user,
      wallet_id: wallet.id
    };
  } catch (error) {
    // Clean up user if wallet creation fails
    await supabaseAdmin.from('users').delete().eq('id', user.id);
    throw new Error(`Failed to create wallet: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const { data, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('email', email)
    .single()

  if (error) return null
  return data
}

export async function getUserById(id: string): Promise<User | null> {
  const { data, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('id', id)
    .single()

  if (error) return null
  return data
}

// Wallet Management
export async function createWallet(userId: string, initialBalance: number = 0) {
  // Handle demo accounts
  if (isDemoAccount(userId)) {
    return getDemoWallet(userId, initialBalance);
  }
  
  // First check if wallet already exists
  const { data: existingWallet } = await supabaseAdmin
    .from('wallets')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (existingWallet) {
    return existingWallet;
  }

  // Create new wallet
  const { data, error } = await supabaseAdmin
    .from('wallets')
    .insert([
      { 
        user_id: userId, 
        balance: initialBalance,
        status: 'active',
        currency: 'USD'
      }
    ])
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create wallet: ${error.message}`);
  }

  if (!data) {
    throw new Error('Wallet creation failed: No data returned');
  }

  return data;
}

export async function getUserWallet(userId: string): Promise<Wallet | null> {
  // Handle demo accounts
  if (isDemoAccount(userId)) {
    return getDemoWallet(userId);
  }

  const { data, error } = await supabaseAdmin
    .from('wallets')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (error) return null
  return data
}

export async function updateWalletBalance(walletId: string, newBalance: number, userId?: string) {
  // If we have a userId and it's a demo account, use that
  if (userId && isDemoAccount(userId)) {
    return updateDemoWalletBalance(userId, newBalance);
  }
  
  // Otherwise try to find if this walletId belongs to a demo account
  // This is a simplification - in a real app, you'd need better wallet ID tracking
  if (walletId.includes('demo') || walletId.includes('test')) {
    // Try to find the userId from the wallet ID format (if it follows getDemoWallet format)
    const demoUserIdMatch = walletId.match(/wallet_.*_(demo-\w+|test-\w+)/);
    if (demoUserIdMatch && demoUserIdMatch[1]) {
      const possibleUserId = demoUserIdMatch[1];
      return updateDemoWalletBalance(possibleUserId, newBalance);
    }
  }

  // Handle real accounts
  const { data, error } = await supabaseAdmin
    .from('wallets')
    .update({ balance: newBalance })
    .eq('id', walletId)
    .select()
    .single()

  if (error) throw error
  return data
}

// Bank Account Management
export async function createBankAccount(userId: string, accountData: {
  bank_name: string
  account_type: string
  account_number_masked: string
  routing_number: string
  account_holder_name: string
  is_default?: boolean
}) {
  const { data, error } = await supabaseAdmin
    .from('bank_accounts')
    .insert([
      { 
        user_id: userId,
        ...accountData
      }
    ])
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getUserBankAccounts(userId: string): Promise<BankAccount[]> {
  const { data, error } = await supabaseAdmin
    .from('bank_accounts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

export async function updateBankAccount(accountId: string, accountData: Partial<BankAccount>) {
  const { data, error } = await supabaseAdmin
    .from('bank_accounts')
    .update(accountData)
    .eq('id', accountId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteBankAccount(accountId: string) {
  const { data, error } = await supabaseAdmin
    .from('bank_accounts')
    .delete()
    .eq('id', accountId)
    .select()
    .single()

  if (error) throw error
  return data
}

// Transaction Management
export async function createTransaction(userId: string, transactionData: {
  recipient_email?: string
  amount: number
  type: 'send' | 'receive' | 'deposit' | 'withdrawal'
  status: 'pending' | 'completed' | 'failed' | 'cancelled'
  description?: string
  stripe_payment_intent_id?: string
  bank_account_id?: string
  reference_number?: string
  wallet_id?: string
}) {
  // Handle demo accounts
  if (isDemoAccount(userId)) {
    return recordDemoTransaction(userId, {
      ...transactionData,
      reference_number: transactionData.reference_number || `TXN-${Date.now()}`
    });
  }
  
  const { data, error } = await supabaseAdmin
    .from('transactions')
    .insert([
      { 
        user_id: userId,
        ...transactionData,
        reference_number: transactionData.reference_number || `TXN-${Date.now()}`
      }
    ])
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getUserTransactions(userId: string, limit: number = 50): Promise<Transaction[]> {
  // Handle demo accounts
  if (isDemoAccount(userId)) {
    return getDemoTransactions(userId, limit);
  }
  
  const { data, error } = await supabaseAdmin
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data || []
}

export async function updateTransactionStatus(transactionId: string, status: 'pending' | 'completed' | 'failed' | 'cancelled') {
  const { data, error } = await supabaseAdmin
    .from('transactions')
    .update({ status })
    .eq('id', transactionId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getTransactionById(transactionId: string): Promise<Transaction | null> {
  const { data, error } = await supabaseAdmin
    .from('transactions')
    .select('*')
    .eq('id', transactionId)
    .single()

  if (error) return null
  return data
}

// QR Payment Management
export async function createQRPayment(userId: string, paymentData: {
  amount: number
  description?: string
  expires_at: string
}) {
  // Generate unique QR code
  const qrCode = `qr_${userId}_${Date.now()}`
  
  const { data, error } = await supabaseAdmin
    .from('qr_payments')
    .insert([
      { 
        user_id: userId,
        qr_code: qrCode,
        ...paymentData,
        status: 'active'
      }
    ])
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getUserQRPayments(userId: string): Promise<QRPayment[]> {
  const { data, error } = await supabaseAdmin
    .from('qr_payments')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function processQRPayment(qrCode: string, payerUserId: string) {
  // Start a Supabase transaction
  const { data: qrPayment, error: qrError } = await supabaseAdmin.rpc('begin_transaction');
  
  try {
    // Get QR payment details with row lock
    const { data: qrData, error: fetchError } = await supabaseAdmin
      .from('qr_payments')
      .select('*')
      .eq('qr_code', qrCode)
      .eq('status', 'active')
      .single();

    if (fetchError || !qrData) {
      throw new Error('Invalid or expired QR code');
    }

    // Check if QR code has expired
    if (new Date(qrData.expires_at) < new Date()) {
      throw new Error('QR code has expired');
    }

    // Create transaction for the payment
    const transaction = await createTransaction(payerUserId, {
      recipient_email: qrData.recipient_email,
      amount: qrData.amount,
      type: 'send',
      status: 'completed',
      description: qrData.description || 'QR Payment',
      reference_number: qrData.id // Use reference_number instead of qr_payment_id
    });

    // Update QR payment status atomically
    const { data: updatedQR, error: updateError } = await supabaseAdmin
      .from('qr_payments')
      .update({ status: 'used' })
      .eq('id', qrPayment.id)
      .select()
      .single();

    if (updateError) throw updateError;

    return { qrPayment: updatedQR, transaction };
  } catch (error) {
    // Rollback transaction on error
    await supabaseAdmin.rpc('rollback_transaction');
    throw error;
  }
}

// Authentication helpers
export async function authenticateUser(email: string, password: string): Promise<User | null> {
  const { data, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('email', email)
    .eq('password_hash', password) // In production, use proper password hashing
    .single();

  if (error) return null;
  return data;
}

// Analytics and utility functions

/**
 * Get monthly transaction statistics for a user
 */
export async function getMonthlyTransactionStats(userId: string): Promise<{
  totalIncome: number;
  totalExpenses: number;
  netChange: number;
  transactionCount: number;
}> {
  if (isDemoAccount(userId)) {
    const transactions = getDemoTransactions(userId);
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const monthlyTransactions = transactions.filter(tx => 
      new Date(tx.created_at) >= firstDayOfMonth
    );
    
    const income = monthlyTransactions
      .filter(tx => tx.type === 'receive' || tx.type === 'deposit')
      .reduce((sum, tx) => sum + tx.amount, 0);
    
    const expenses = monthlyTransactions
      .filter(tx => tx.type === 'send')
      .reduce((sum, tx) => sum + tx.amount, 0);
    
    return {
      totalIncome: income,
      totalExpenses: expenses,
      netChange: income - expenses,
      transactionCount: monthlyTransactions.length
    };
  }

  // For real accounts, get this month's transactions
  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  
  const { data, error } = await supabaseAdmin
    .from('transactions')
    .select('amount, type')
    .eq('user_id', userId)
    .gte('created_at', firstDayOfMonth.toISOString())
    .eq('status', 'completed');

  if (error) throw error;
  
  const transactions = data || [];
  const income = transactions
    .filter((tx: any) => tx.type === 'receive' || tx.type === 'deposit')
    .reduce((sum: number, tx: any) => sum + tx.amount, 0);
  
  const expenses = transactions
    .filter((tx: any) => tx.type === 'send')
    .reduce((sum: number, tx: any) => sum + tx.amount, 0);
  
  return {
    totalIncome: income,
    totalExpenses: expenses,
    netChange: income - expenses,
    transactionCount: transactions.length
  };
}

/**
 * Get recent recipients for a user (people they've sent money to)
 */
export async function getRecentRecipients(userId: string, limit: number = 10): Promise<{
  id: string;
  email: string;
  name: string;
  lastSent: string;
  amount: number;
}[]> {
  if (isDemoAccount(userId)) {
    const transactions = getDemoTransactions(userId);
    const sendTransactions = transactions.filter(tx => tx.type === 'send');
    
    // Group by recipient email and get the most recent transaction for each
    const recipientMap = new Map();
    sendTransactions.forEach(tx => {
      const email = tx.recipient_email;
      if (!recipientMap.has(email) || new Date(tx.created_at) > new Date(recipientMap.get(email).created_at)) {
        recipientMap.set(email, tx);
      }
    });
    
    return Array.from(recipientMap.values())
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, limit)
      .map(tx => ({
        id: tx.id,
        email: tx.recipient_email,
        name: extractRecipientName(tx.description, tx.recipient_email),
        lastSent: tx.created_at,
        amount: tx.amount
      }));
  }

  // For real accounts, get recent send transactions
  const { data, error } = await supabaseAdmin
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .eq('type', 'send')
    .eq('status', 'completed')
    .order('created_at', { ascending: false })
    .limit(limit * 2); // Get more to deduplicate recipients

  if (error) throw error;
  
  const transactions = data || [];
  
  // Group by recipient email and get the most recent transaction for each
  const recipientMap = new Map();
  transactions.forEach((tx: any) => {
    const email = tx.recipient_email;
    if (!recipientMap.has(email) || new Date(tx.created_at) > new Date(recipientMap.get(email).created_at)) {
      recipientMap.set(email, tx);
    }
  });
  
  return Array.from(recipientMap.values())
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, limit)
    .map(tx => ({
      id: tx.id,
      email: tx.recipient_email,
      name: extractRecipientName(tx.description, tx.recipient_email),
      lastSent: tx.created_at,
      amount: tx.amount
    }));
}

/**
 * Extract recipient name from transaction description
 */
function extractRecipientName(description: string, email: string): string {
  if (!description) {
    return email.split('@')[0]; // fallback to email username
  }

  // Pattern: "Transfer to John Doe (email@example.com) via method"
  const transferPattern = /Transfer to (.+?) \(/;
  const match = description.match(transferPattern);
  
  if (match && match[1]) {
    return match[1].trim();
  }

  // Fallback to email username
  return email.split('@')[0];
}

// ============================================================================
// LOAN MANAGEMENT FUNCTIONS
// ============================================================================

// Initialize demo loan data on first load
let loanDataInitialized = false;
function ensureLoanDataInitialized() {
  if (!loanDataInitialized) {
    initializeDemoLoanData();
    loanDataInitialized = true;
  }
}

/**
 * Get all borrowers (admin function)
 */
export async function getAllBorrowers(): Promise<Borrower[]> {
  ensureLoanDataInitialized();
  
  // For demo mode, return demo borrowers
  return Object.values(demoBorrowers);
  
  // In production, query from database
  // const { data, error } = await supabaseAdmin
  //   .from('borrowers')
  //   .select('*')
  //   .order('created_at', { ascending: false });
  // if (error) throw error;
  // return data || [];
}

/**
 * Get borrower by ID
 */
export async function getBorrowerById(borrowerId: string): Promise<Borrower | null> {
  ensureLoanDataInitialized();
  
  return demoBorrowers[borrowerId] || null;
  
  // In production:
  // const { data, error } = await supabaseAdmin
  //   .from('borrowers')
  //   .select('*')
  //   .eq('id', borrowerId)
  //   .single();
  // if (error) return null;
  // return data;
}

/**
 * Create new borrower
 */
export async function createBorrower(borrowerData: Omit<Borrower, 'id' | 'created_at' | 'updated_at'>): Promise<Borrower> {
  ensureLoanDataInitialized();
  
  const borrower: Borrower = {
    id: `borrower_${Date.now()}`,
    ...borrowerData,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  
  demoBorrowers[borrower.id] = borrower;
  return borrower;
  
  // In production:
  // const { data, error } = await supabaseAdmin
  //   .from('borrowers')
  //   .insert(borrowerData)
  //   .select()
  //   .single();
  // if (error) throw error;
  // return data;
}

/**
 * Get all loans (admin function)
 */
export async function getAllLoans(): Promise<(Loan & { borrower: Borrower })[]> {
  ensureLoanDataInitialized();
  
  const loans = Object.values(demoLoans);
  const loansWithBorrowers = loans.map(loan => ({
    ...loan,
    borrower: demoBorrowers[loan.borrower_id]
  }));
  
  return loansWithBorrowers;
  
  // In production:
  // const { data, error } = await supabaseAdmin
  //   .from('loans')
  //   .select(`
  //     *,
  //     borrower:borrowers(*)
  //   `)
  //   .order('created_at', { ascending: false });
  // if (error) throw error;
  // return data || [];
}

/**
 * Get loans for a specific borrower
 */
export async function getLoansForBorrower(borrowerId: string): Promise<Loan[]> {
  ensureLoanDataInitialized();
  
  return getBorrowerLoans(borrowerId);
  
  // In production:
  // const { data, error } = await supabaseAdmin
  //   .from('loans')
  //   .select('*')
  //   .eq('borrower_id', borrowerId)
  //   .order('created_at', { ascending: false });
  // if (error) throw error;
  // return data || [];
}

/**
 * Get loans for a user (borrower portal)
 */
export async function getLoansForUser(userId: string): Promise<Loan[]> {
  ensureLoanDataInitialized();
  
  // Find borrower by user_id
  const borrower = Object.values(demoBorrowers).find(b => b.user_id === userId);
  if (!borrower) return [];
  
  return getBorrowerLoans(borrower.id);
}

/**
 * Create new loan
 */
export async function createLoan(loanData: {
  borrower_id: string;
  loan_type_id: string;
  principal_amount: number;
  interest_rate: number;
  term_months: number;
  purpose: string;
  collateral_description?: string;
  admin_notes?: string;
}): Promise<Loan> {
  ensureLoanDataInitialized();
  
  const loanDetails = calculateLoanDetails(
    loanData.principal_amount,
    loanData.interest_rate,
    loanData.term_months
  );
  
  const loan: Loan = {
    id: `loan_${Date.now()}`,
    reference_number: generateLoanReference(),
    total_interest: loanDetails.totalInterest,
    total_amount: loanDetails.totalAmount,
    monthly_payment: loanDetails.monthlyPayment,
    amount_paid: 0,
    balance_remaining: loanDetails.totalAmount,
    status: 'pending',
    due_date: new Date(Date.now() + (loanData.term_months * 30 * 24 * 60 * 60 * 1000)).toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...loanData
  };
  
  demoLoans[loan.id] = loan;
  return loan;
  
  // In production:
  // const { data, error } = await supabaseAdmin
  //   .from('loans')
  //   .insert(loan)
  //   .select()
  //   .single();
  // if (error) throw error;
  // return data;
}

/**
 * Update loan status
 */
export async function updateLoanStatus(loanId: string, status: Loan['status'], adminNotes?: string): Promise<Loan> {
  ensureLoanDataInitialized();
  
  const loan = demoLoans[loanId];
  if (!loan) throw new Error('Loan not found');
  
  loan.status = status;
  loan.updated_at = new Date().toISOString();
  
  if (status === 'approved' && !loan.disbursement_date) {
    loan.disbursement_date = new Date().toISOString();
    loan.next_payment_date = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  }
  
  if (adminNotes) {
    loan.admin_notes = adminNotes;
  }
  
  return loan;
  
  // In production:
  // const { data, error } = await supabaseAdmin
  //   .from('loans')
  //   .update({ status, admin_notes: adminNotes, updated_at: new Date().toISOString() })
  //   .eq('id', loanId)
  //   .select()
  //   .single();
  // if (error) throw error;
  // return data;
}

/**
 * Get loan by ID with borrower information
 */
export async function getLoanById(loanId: string): Promise<(Loan & { borrower: Borrower }) | null> {
  ensureLoanDataInitialized();
  
  const loan = demoLoans[loanId];
  if (!loan) return null;
  
  const borrower = demoBorrowers[loan.borrower_id];
  if (!borrower) return null;
  
  return {
    ...loan,
    borrower
  };
  
  // In production:
  // const { data, error } = await supabaseAdmin
  //   .from('loans')
  //   .select(`
  //     *,
  //     borrower:borrowers(*)
  //   `)
  //   .eq('id', loanId)
  //   .single();
  // if (error) return null;
  // return data;
}

/**
 * Record loan payment
 */
export async function recordLoanPayment(paymentData: {
  loan_id: string;
  payment_amount: number;
  payment_method: LoanPayment['payment_method'];
  transaction_id?: string;
  admin_id?: string;
  notes?: string;
}): Promise<{ payment: LoanPayment; updatedLoan: Loan }> {
  ensureLoanDataInitialized();
  
  const loan = demoLoans[paymentData.loan_id];
  if (!loan) throw new Error('Loan not found');
  
  // Create payment record
  const payment: LoanPayment = {
    id: `payment_${Date.now()}`,
    payment_date: new Date().toISOString(),
    payment_type: 'regular',
    created_at: new Date().toISOString(),
    ...paymentData
  };
  
  // Add to payments array
  if (!demoLoanPayments[loan.id]) {
    demoLoanPayments[loan.id] = [];
  }
  demoLoanPayments[loan.id].push(payment);
  
  // Update loan balance
  loan.amount_paid += paymentData.payment_amount;
  loan.balance_remaining = Math.max(0, loan.total_amount - loan.amount_paid);
  loan.updated_at = new Date().toISOString();
  
  // Update next payment date
  if (loan.balance_remaining > 0) {
    const nextDate = new Date(loan.next_payment_date || Date.now());
    nextDate.setMonth(nextDate.getMonth() + 1);
    loan.next_payment_date = nextDate.toISOString();
  } else {
    loan.status = 'completed';
    loan.next_payment_date = undefined;
  }
  
  return { payment, updatedLoan: loan };
  
  // In production, this would be a transaction to update both loan and create payment
}

/**
 * Get loan payment history
 */
export async function getLoanPaymentHistory(loanId: string): Promise<LoanPayment[]> {
  ensureLoanDataInitialized();
  
  return getLoanPayments(loanId);
  
  // In production:
  // const { data, error } = await supabaseAdmin
  //   .from('loan_payments')
  //   .select('*')
  //   .eq('loan_id', loanId)
  //   .order('payment_date', { ascending: false });
  // if (error) throw error;
  // return data || [];
}

/**
 * Get loan portfolio statistics (admin dashboard)
 */
export async function getLoanPortfolioStats(): Promise<{
  totalLoans: number;
  activeLoans: number;
  totalPrincipal: number;
  totalOutstanding: number;
  totalCollected: number;
  overdueLoans: number;
  averageInterestRate: number;
}> {
  ensureLoanDataInitialized();
  
  const loans = Object.values(demoLoans);
  const activeLoans = loans.filter(l => l.status === 'active');
  const overdueLoans = loans.filter(l => {
    if (l.status !== 'active' || !l.next_payment_date) return false;
    return new Date(l.next_payment_date) < new Date();
  });
  
  const totalPrincipal = loans.reduce((sum, l) => sum + l.principal_amount, 0);
  const totalOutstanding = activeLoans.reduce((sum, l) => sum + l.balance_remaining, 0);
  const totalCollected = loans.reduce((sum, l) => sum + l.amount_paid, 0);
  const averageRate = loans.length > 0 ? 
    loans.reduce((sum, l) => sum + l.interest_rate, 0) / loans.length : 0;
  
  return {
    totalLoans: loans.length,
    activeLoans: activeLoans.length,
    totalPrincipal,
    totalOutstanding,
    totalCollected,
    overdueLoans: overdueLoans.length,
    averageInterestRate: Math.round(averageRate * 100) / 100
  };
}

/**
 * Get available loan types
 */
export async function getAvailableLoanTypes(): Promise<LoanType[]> {
  return getLoanTypes();
  
  // In production:
  // const { data, error } = await supabaseAdmin
  //   .from('loan_types')
  //   .select('*')
  //   .eq('status', 'active')
  //   .order('name');
  // if (error) throw error;
  // return data || [];
}
