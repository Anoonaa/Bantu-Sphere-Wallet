// demo-utils.ts - Utilities for handling demo accounts without database
import { v4 as uuidv4 } from 'uuid';

// Demo wallet storage (in-memory for demo accounts)
const demoWallets: Record<string, any> = {};
const demoTransactions: Record<string, any[]> = {};

/**
 * Get or create a demo wallet for a user ID
 */
export function getDemoWallet(userId: string, initialBalance: number = 500) {
  // For demo accounts, generate a fake wallet
  if (!demoWallets[userId]) {
    const walletId = `wallet_${uuidv4()}`;
    demoWallets[userId] = {
      id: walletId,
      user_id: userId,
      balance: initialBalance,
      currency: 'USD',
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }
  
  return demoWallets[userId];
}

/**
 * Update a demo wallet balance
 */
// Set absolute balance for demo wallet (keeps API parity with DB updateWalletBalance)
export function updateDemoWalletBalance(userId: string, newBalance: number) {
  const wallet = getDemoWallet(userId);
  wallet.balance = newBalance;
  wallet.updated_at = new Date().toISOString();
  return wallet;
}

// Increment helper (optional utility)
export function incrementDemoWalletBalance(userId: string, amount: number) {
  const wallet = getDemoWallet(userId);
  wallet.balance += amount;
  wallet.updated_at = new Date().toISOString();
  return wallet;
}

/**
 * Record a demo transaction
 */
export function recordDemoTransaction(userId: string, transactionData: any) {
  if (!demoTransactions[userId]) {
    demoTransactions[userId] = [];
  }
  
  const transaction = {
    id: `tx_${uuidv4()}`,
    user_id: userId,
    ...transactionData,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  
  demoTransactions[userId].push(transaction);
  return transaction;
}

/**
 * Get demo transactions for a user
 */
export function getDemoTransactions(userId: string, limit: number = 50) {
  if (!demoTransactions[userId]) {
    return [];
  }
  
  return demoTransactions[userId]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, limit);
}

/**
 * Check if a user ID is a demo account
 */
export function isDemoAccount(userId: string): boolean {
  return userId.startsWith('demo-') || userId.startsWith('test-');
}
