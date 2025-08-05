import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types for our database
export interface User {
  id: string
  email: string
  name: string
  created_at: string
  updated_at: string
}

export interface Wallet {
  id: string
  user_id: string
  balance: number
  currency: string
  created_at: string
  updated_at: string
}

export interface Transaction {
  id: string
  user_id: string
  from_wallet_id?: string
  to_wallet_id?: string
  recipient_email?: string
  amount: number
  currency: string
  type: 'send' | 'receive' | 'deposit' | 'withdrawal'
  status: 'pending' | 'completed' | 'failed' | 'cancelled'
  description?: string
  stripe_payment_intent_id?: string
  created_at: string
  updated_at: string
}

export interface BankAccount {
  id: string
  user_id: string
  bank_name: string
  account_type: string
  account_number_masked: string
  routing_number?: string
  account_holder_name: string
  is_default: boolean
  is_verified: boolean
  created_at: string
  updated_at: string
}

export interface QRPayment {
  id: string
  user_id: string
  amount: number
  currency: string
  description?: string
  qr_code: string
  expires_at: string
  status: 'active' | 'used' | 'expired' | 'cancelled'
  used_by_user_id?: string
  transaction_id?: string
  created_at: string
  updated_at: string
}
