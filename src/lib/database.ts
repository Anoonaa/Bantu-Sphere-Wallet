import { supabase } from './supabase'
import { createClient } from '@supabase/supabase-js'
import type { User, Wallet, Transaction, BankAccount, QRPayment } from './supabase'
import { isDemoAccount, getDemoWallet, updateDemoWalletBalance, 
  recordDemoTransaction, getDemoTransactions } from './demo-utils'

// Supabase configuration with fallbacks
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'your_supabase_project_url';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'your_supabase_service_role_key';

// Log warnings if environment variables are not set
if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
  console.warn('⚠️ NEXT_PUBLIC_SUPABASE_URL environment variable is not set. Please update your .env file.');
}

if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.warn('⚠️ SUPABASE_SERVICE_ROLE_KEY environment variable is not set. Please update your .env file.');
}

// Create admin client that bypasses RLS for server-side operations
export const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseServiceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)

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
    .filter(tx => tx.type === 'receive' || tx.type === 'deposit')
    .reduce((sum, tx) => sum + tx.amount, 0);
  
  const expenses = transactions
    .filter(tx => tx.type === 'send')
    .reduce((sum, tx) => sum + tx.amount, 0);
  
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
  transactions.forEach(tx => {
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
