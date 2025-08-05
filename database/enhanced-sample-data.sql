-- Enhanced sample data for testing all features
-- This script adds comprehensive test data for the Bantu Sphere Wallet

-- Clear existing data (be careful in production!)
DELETE FROM qr_payments;
DELETE FROM transactions;
DELETE FROM bank_accounts;
DELETE FROM wallets;
DELETE FROM users;

-- Reset sequences
ALTER SEQUENCE users_id_seq RESTART WITH 1;
ALTER SEQUENCE wallets_id_seq RESTART WITH 1;
ALTER SEQUENCE transactions_id_seq RESTART WITH 1;
ALTER SEQUENCE bank_accounts_id_seq RESTART WITH 1;
ALTER SEQUENCE qr_payments_id_seq RESTART WITH 1;

-- Insert test users
INSERT INTO users (email, name, password_hash, created_at, updated_at) VALUES
('test@example.com', 'Test User', '$2b$10$K8gI4h0BZJzjKJ.HcUzKmOoLk9U8JzUgYQKGtGJyY5UzGJKzJKzJK', NOW(), NOW()),
('recipient@example.com', 'Recipient User', '$2b$10$K8gI4h0BZJzjKJ.HcUzKmOoLk9U8JzUgYQKGtGJyY5UzGJKzJKzJK', NOW(), NOW()),
('alice@example.com', 'Alice Johnson', '$2b$10$K8gI4h0BZJzjKJ.HcUzKmOoLk9U8JzUgYQKGtGJyY5UzGJKzJKzJK', NOW(), NOW()),
('bob@example.com', 'Bob Smith', '$2b$10$K8gI4h0BZJzjKJ.HcUzKmOoLk9U8JzUgYQKGtGJyY5UzGJKzJKzJK', NOW(), NOW()),
('charlie@example.com', 'Charlie Brown', '$2b$10$K8gI4h0BZJzjKJ.HcUzKmOoLk9U8JzUgYQKGtGJyY5UzGJKzJKzJK', NOW(), NOW());

-- Insert wallets for each user
INSERT INTO wallets (user_id, balance, currency, created_at, updated_at) VALUES
(1, 250.00, 'USD', NOW(), NOW()),  -- test@example.com
(2, 500.00, 'USD', NOW(), NOW()),  -- recipient@example.com
(3, 1250.75, 'USD', NOW(), NOW()), -- alice@example.com
(4, 875.50, 'USD', NOW(), NOW()),  -- bob@example.com
(5, 125.25, 'USD', NOW(), NOW());  -- charlie@example.com

-- Insert bank accounts
INSERT INTO bank_accounts (user_id, bank_name, account_holder_name, account_number, routing_number, account_type, is_primary, created_at, updated_at) VALUES
(1, 'Chase Bank', 'Test User', '****1234', '021000021', 'checking', true, NOW(), NOW()),
(1, 'Bank of America', 'Test User', '****5678', '026009593', 'savings', false, NOW(), NOW()),
(2, 'Wells Fargo', 'Recipient User', '****9876', '121000248', 'checking', true, NOW(), NOW()),
(3, 'Citibank', 'Alice Johnson', '****1111', '021000089', 'checking', true, NOW(), NOW()),
(4, 'US Bank', 'Bob Smith', '****2222', '091000022', 'checking', true, NOW(), NOW()),
(5, 'TD Bank', 'Charlie Brown', '****3333', '031101266', 'savings', true, NOW(), NOW());

-- Insert sample transactions
INSERT INTO transactions (user_id, recipient_email, amount, type, status, description, created_at, updated_at) VALUES
-- Test user transactions
(1, 'recipient@example.com', 50.00, 'send', 'completed', 'Coffee shop payment', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days'),
(1, 'test@example.com', 100.00, 'deposit', 'completed', 'Wallet deposit', NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days'),
(1, 'alice@example.com', 25.00, 'send', 'completed', 'Lunch split', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
(1, 'test@example.com', 75.00, 'deposit', 'completed', 'Bank transfer', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),
(1, 'bob@example.com', 35.00, 'send', 'completed', 'Movie tickets', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),

-- Recipient user transactions
(2, 'test@example.com', 30.00, 'send', 'completed', 'Gas money', NOW() - INTERVAL '6 days', NOW() - INTERVAL '6 days'),
(2, 'recipient@example.com', 200.00, 'deposit', 'completed', 'Paycheck deposit', NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days'),
(2, 'charlie@example.com', 45.00, 'send', 'completed', 'Dinner payment', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),

-- Alice transactions
(3, 'bob@example.com', 100.00, 'send', 'completed', 'Rent contribution', NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days'),
(3, 'alice@example.com', 500.00, 'deposit', 'completed', 'Salary deposit', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days'),
(3, 'test@example.com', 80.00, 'send', 'completed', 'Shopping reimbursement', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),

-- Bob transactions
(4, 'alice@example.com', 120.00, 'send', 'completed', 'Utility bill split', NOW() - INTERVAL '6 days', NOW() - INTERVAL '6 days'),
(4, 'bob@example.com', 400.00, 'deposit', 'completed', 'Freelance payment', NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days'),
(4, 'charlie@example.com', 60.00, 'send', 'completed', 'Concert tickets', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),

-- Charlie transactions
(5, 'test@example.com', 15.00, 'send', 'completed', 'Coffee', NOW() - INTERVAL '8 days', NOW() - INTERVAL '8 days'),
(5, 'charlie@example.com', 150.00, 'deposit', 'completed', 'Birthday money', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days'),
(5, 'alice@example.com', 20.00, 'send', 'completed', 'Parking fee', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days');

-- Insert QR payment records
INSERT INTO qr_payments (user_id, merchant_name, amount, qr_code_data, status, transaction_reference, created_at, updated_at) VALUES
(1, 'Starbucks Coffee', 12.50, 'QR_DATA_STARBUCKS_12_50', 'completed', 'TXN_QR_001', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
(1, 'Target Store', 45.75, 'QR_DATA_TARGET_45_75', 'completed', 'TXN_QR_002', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),
(2, 'McDonald''s', 8.99, 'QR_DATA_MCDONALDS_8_99', 'completed', 'TXN_QR_003', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),
(3, 'Walmart', 67.20, 'QR_DATA_WALMART_67_20', 'completed', 'TXN_QR_004', NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days'),
(4, 'Subway', 11.50, 'QR_DATA_SUBWAY_11_50', 'completed', 'TXN_QR_005', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days'),
(5, 'CVS Pharmacy', 23.45, 'QR_DATA_CVS_23_45', 'completed', 'TXN_QR_006', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day');

-- Add some pending transactions for testing
INSERT INTO transactions (user_id, recipient_email, amount, type, status, description, created_at, updated_at) VALUES
(1, 'pending@example.com', 100.00, 'send', 'pending', 'Pending transfer', NOW() - INTERVAL '1 hour', NOW() - INTERVAL '1 hour'),
(2, 'processing@example.com', 75.00, 'send', 'processing', 'Processing payment', NOW() - INTERVAL '30 minutes', NOW() - INTERVAL '30 minutes');

-- Verify the data
SELECT 'Users created:' as info, COUNT(*) as count FROM users
UNION ALL
SELECT 'Wallets created:', COUNT(*) FROM wallets
UNION ALL
SELECT 'Bank accounts created:', COUNT(*) FROM bank_accounts
UNION ALL
SELECT 'Transactions created:', COUNT(*) FROM transactions
UNION ALL
SELECT 'QR payments created:', COUNT(*) FROM qr_payments;
