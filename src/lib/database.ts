import { supabase } from './supabase'
import { createClient } from '@supabase/supabase-js'
import type { User, Wallet, Transaction, BankAccount, QRPayment } from './supabase'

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
const supabaseAdmin = createClient(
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
  const { data, error } = await supabaseAdmin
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

  if (error) throw error

  // Create default wallet for new user
  await createWallet(data.id, 0)

  return data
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
  const { data, error } = await supabaseAdmin
    .from('wallets')
    .insert([
      { 
        user_id: userId, 
        balance: initialBalance 
      }
    ])
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getUserWallet(userId: string): Promise<Wallet | null> {
  const { data, error } = await supabaseAdmin
    .from('wallets')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (error) return null
  return data
}

export async function updateWalletBalance(walletId: string, newBalance: number) {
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
  recipient_email: string
  amount: number
  type: 'send' | 'receive' | 'deposit' | 'withdrawal'
  status: 'pending' | 'completed' | 'failed' | 'cancelled'
  description?: string
  stripe_payment_intent_id?: string
  bank_account_id?: string
  reference_number?: string
}) {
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
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

export async function processQRPayment(qrCode: string, payerUserId: string) {
  // Get QR payment details
  const { data: qrPayment, error: qrError } = await supabaseAdmin
    .from('qr_payments')
    .select('*')
    .eq('qr_code', qrCode)
    .eq('status', 'active')
    .single()

  if (qrError || !qrPayment) {
    throw new Error('Invalid or expired QR code')
  }

  // Check if QR code has expired
  if (new Date(qrPayment.expires_at) < new Date()) {
    throw new Error('QR code has expired')
  }

  // Create transaction for the payment
  const transaction = await createTransaction(payerUserId, {
    recipient_email: 'qr-payment',
    amount: qrPayment.amount,
    type: 'send',
    status: 'completed',
    description: qrPayment.description || 'QR Payment'
  })

  // Update QR payment status
  const { data, error } = await supabaseAdmin
    .from('qr_payments')
    .update({ status: 'used' })
    .eq('id', qrPayment.id)
    .select()
    .single()

  if (error) throw error

  return { qrPayment: data, transaction }
}

// Authentication helpers
export async function authenticateUser(email: string, password: string): Promise<User | null> {
  const { data, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('email', email)
    .eq('password_hash', password) // In production, use proper password hashing
    .single()

  if (error) return null
  return data
}
