-- Bantu Sphere Wallet Database Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255), -- For demo accounts
  avatar_url TEXT,
  phone VARCHAR(50),
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Wallets table
CREATE TABLE wallets (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  balance DECIMAL(15,2) DEFAULT 0.00,
  currency VARCHAR(3) DEFAULT 'USD',
  is_primary BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bank accounts table
CREATE TABLE bank_accounts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  bank_name VARCHAR(255) NOT NULL,
  account_type VARCHAR(50) NOT NULL, -- 'checking', 'savings'
  account_number_masked VARCHAR(20) NOT NULL, -- e.g., '****1234'
  account_number_encrypted TEXT, -- Full number encrypted
  routing_number VARCHAR(20),
  account_holder_name VARCHAR(255) NOT NULL,
  is_default BOOLEAN DEFAULT false,
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transactions table
CREATE TABLE transactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  from_wallet_id UUID REFERENCES wallets(id),
  to_wallet_id UUID REFERENCES wallets(id),
  recipient_email VARCHAR(255),
  amount DECIMAL(15,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  fee DECIMAL(15,2) DEFAULT 0.00,
  type VARCHAR(20) NOT NULL, -- 'send', 'receive', 'deposit', 'withdrawal'
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'cancelled'
  description TEXT,
  stripe_payment_intent_id VARCHAR(255),
  bank_account_id UUID REFERENCES bank_accounts(id),
  reference_number VARCHAR(50) UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- QR payments table
CREATE TABLE qr_payments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  amount DECIMAL(15,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  description TEXT,
  qr_code TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE,
  status VARCHAR(20) DEFAULT 'active', -- 'active', 'used', 'expired', 'cancelled'
  used_by_user_id UUID REFERENCES users(id),
  transaction_id UUID REFERENCES transactions(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_wallets_user_id ON wallets(user_id);
CREATE INDEX idx_bank_accounts_user_id ON bank_accounts(user_id);
CREATE INDEX idx_qr_payments_user_id ON qr_payments(user_id);
CREATE INDEX idx_qr_payments_status ON qr_payments(status);

-- RLS (Row Level Security) policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE qr_payments ENABLE ROW LEVEL SECURITY;

-- Users can only see their own data
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view own wallets" ON wallets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can view own bank accounts" ON bank_accounts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own bank accounts" ON bank_accounts FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own transactions" ON transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create transactions" ON transactions FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own QR payments" ON qr_payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own QR payments" ON qr_payments FOR ALL USING (auth.uid() = user_id);

-- Insert demo users
INSERT INTO users (id, email, name, password_hash) VALUES 
('550e8400-e29b-41d4-a716-446655440000', 'demo@bantu-sphere.com', 'Demo User', 'demo123'),
('550e8400-e29b-41d4-a716-446655440001', 'test@bantu-sphere.com', 'Test User', 'test123');

-- Insert demo wallets
INSERT INTO wallets (user_id, balance) VALUES 
('550e8400-e29b-41d4-a716-446655440000', 500.00),
('550e8400-e29b-41d4-a716-446655440001', 250.00);

-- Insert demo bank accounts
INSERT INTO bank_accounts (user_id, bank_name, account_type, account_number_masked, account_holder_name, is_default) VALUES 
('550e8400-e29b-41d4-a716-446655440000', 'Chase Bank', 'Checking', '****1234', 'Demo User', true),
('550e8400-e29b-41d4-a716-446655440000', 'Bank of America', 'Savings', '****5678', 'Demo User', false),
('550e8400-e29b-41d4-a716-446655440001', 'Wells Fargo', 'Checking', '****9876', 'Test User', true);

-- Insert demo transactions
INSERT INTO transactions (user_id, recipient_email, amount, type, status, description, reference_number) VALUES 
('550e8400-e29b-41d4-a716-446655440000', 'john@example.com', 150.00, 'send', 'completed', 'Lunch payment', 'TXN-001'),
('550e8400-e29b-41d4-a716-446655440000', 'sarah@example.com', 75.50, 'send', 'completed', 'Movie tickets', 'TXN-002'),
('550e8400-e29b-41d4-a716-446655440001', 'mike@example.com', 200.00, 'send', 'completed', 'Rent payment', 'TXN-003'),
('550e8400-e29b-41d4-a716-446655440001', 'alice@example.com', 45.25, 'send', 'pending', 'Coffee shop', 'TXN-004');

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_wallets_updated_at BEFORE UPDATE ON wallets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bank_accounts_updated_at BEFORE UPDATE ON bank_accounts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_qr_payments_updated_at BEFORE UPDATE ON qr_payments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
