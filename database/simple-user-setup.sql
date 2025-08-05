-- Simplified test user setup - FIXED VERSION
-- Run this in your Supabase SQL editor

-- Clear existing test users and their data
DELETE FROM qr_payments WHERE user_id IN (SELECT id FROM users WHERE email IN ('test@example.com', 'recipient@example.com'));
DELETE FROM transactions WHERE user_id IN (SELECT id FROM users WHERE email IN ('test@example.com', 'recipient@example.com'));
DELETE FROM bank_accounts WHERE user_id IN (SELECT id FROM users WHERE email IN ('test@example.com', 'recipient@example.com'));
DELETE FROM wallets WHERE user_id IN (SELECT id FROM users WHERE email IN ('test@example.com', 'recipient@example.com'));
DELETE FROM users WHERE email IN ('test@example.com', 'recipient@example.com');

-- Insert test users with proper password hash
INSERT INTO users (email, name, password_hash, created_at, updated_at) VALUES
('test@example.com', 'Demo User', '$2b$10$K8gI4h0BZJzjKJ.HcUzKmOoLk9U8JzUgYQKGtGJyY5UzGJKzJKzJK', NOW(), NOW()),
('recipient@example.com', 'Test User', '$2b$10$K8gI4h0BZJzjKJ.HcUzKmOoLk9U8JzUgYQKGtGJyY5UzGJKzJKzJK', NOW(), NOW());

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

-- Add initial deposit transactions
INSERT INTO transactions (user_id, recipient_email, amount, type, status, description, created_at, updated_at)
SELECT 
    u.id,
    u.email as recipient_email,
    CASE 
        WHEN u.email = 'test@example.com' THEN 250.00
        WHEN u.email = 'recipient@example.com' THEN 100.00
    END as amount,
    'deposit' as type,
    'completed' as status,
    'Initial wallet setup' as description,
    NOW() - INTERVAL '1 day' as created_at,
    NOW() - INTERVAL '1 day' as updated_at
FROM users u 
WHERE u.email IN ('test@example.com', 'recipient@example.com');

-- Verify the setup
SELECT 
    'Setup Complete' as status,
    u.email,
    u.name,
    w.balance,
    w.currency,
    (SELECT COUNT(*) FROM transactions t WHERE t.user_id = u.id) as transaction_count
FROM users u
LEFT JOIN wallets w ON u.id = w.user_id
WHERE u.email IN ('test@example.com', 'recipient@example.com')
ORDER BY u.email;
