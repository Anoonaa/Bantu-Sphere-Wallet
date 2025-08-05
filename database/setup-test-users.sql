-- Quick setup for test users
-- Run this in your Supabase SQL editor to ensure test users exist

-- Clear and recreate test users
DELETE FROM qr_payments WHERE user_id IN (SELECT id FROM users WHERE email IN ('test@example.com', 'recipient@example.com'));
DELETE FROM transactions WHERE user_id IN (SELECT id FROM users WHERE email IN ('test@example.com', 'recipient@example.com'));
DELETE FROM bank_accounts WHERE user_id IN (SELECT id FROM users WHERE email IN ('test@example.com', 'recipient@example.com'));
DELETE FROM wallets WHERE user_id IN (SELECT id FROM users WHERE email IN ('test@example.com', 'recipient@example.com'));
DELETE FROM users WHERE email IN ('test@example.com', 'recipient@example.com');

-- Insert test users
INSERT INTO users (email, name, password_hash, created_at, updated_at) VALUES
('test@example.com', 'Demo User', '$2b$10$rZ7tIk.8YQaL9KZGfH.8UO3nY8tFKKzQzKJl2mhwKjKlKKjKlKjKl', NOW(), NOW()),
('recipient@example.com', 'Test User', '$2b$10$rZ7tIk.8YQaL9KZGfH.8UO3nY8tFKKzQzKJl2mhwKjKlKKjKlKjKl', NOW(), NOW());

-- Insert wallets for test users
INSERT INTO wallets (user_id, balance, currency, created_at, updated_at) 
SELECT 
    u.id,
    CASE 
        WHEN u.email = 'test@example.com' THEN 250.00
        WHEN u.email = 'recipient@example.com' THEN 100.00
        ELSE 0.00
    END as balance,
    'USD' as currency,
    NOW() as created_at,
    NOW() as updated_at
FROM users u 
WHERE u.email IN ('test@example.com', 'recipient@example.com');

-- Insert some sample bank accounts
INSERT INTO bank_accounts (user_id, bank_name, account_holder_name, account_number_masked, routing_number, account_type, is_default, created_at, updated_at)
SELECT 
    u.id,
    CASE 
        WHEN u.email = 'test@example.com' THEN 'Chase Bank'
        WHEN u.email = 'recipient@example.com' THEN 'Wells Fargo'
    END as bank_name,
    u.name as account_holder_name,
    CASE 
        WHEN u.email = 'test@example.com' THEN '****1234'
        WHEN u.email = 'recipient@example.com' THEN '****5678'
    END as account_number_masked,
    CASE 
        WHEN u.email = 'test@example.com' THEN '021000021'
        WHEN u.email = 'recipient@example.com' THEN '121000248'
    END as routing_number,
    'checking' as account_type,
    true as is_default,
    NOW() as created_at,
    NOW() as updated_at
FROM users u 
WHERE u.email IN ('test@example.com', 'recipient@example.com');

-- Add some initial transactions
INSERT INTO transactions (user_id, recipient_email, amount, type, status, description, created_at, updated_at)
SELECT 
    u.id,
    CASE 
        WHEN u.email = 'test@example.com' THEN 'test@example.com'
        WHEN u.email = 'recipient@example.com' THEN 'recipient@example.com'
    END as recipient_email,
    CASE 
        WHEN u.email = 'test@example.com' THEN 150.00
        WHEN u.email = 'recipient@example.com' THEN 50.00
    END as amount,
    'deposit' as type,
    'completed' as status,
    'Initial wallet deposit' as description,
    NOW() - INTERVAL '1 day' as created_at,
    NOW() - INTERVAL '1 day' as updated_at
FROM users u 
WHERE u.email IN ('test@example.com', 'recipient@example.com');

-- Verify setup
SELECT 
    u.email,
    u.name,
    w.balance,
    w.currency,
    (SELECT COUNT(*) FROM transactions t WHERE t.user_id = u.id) as transaction_count
FROM users u
LEFT JOIN wallets w ON u.id = w.user_id
WHERE u.email IN ('test@example.com', 'recipient@example.com')
ORDER BY u.email;
