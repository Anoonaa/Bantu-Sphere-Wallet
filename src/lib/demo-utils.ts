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

    // Add some sample transactions for new demo accounts
    if (!demoTransactions[userId] || demoTransactions[userId].length === 0) {
      initializeDemoTransactions(userId);
    }
  }
  
  return demoWallets[userId];
}

/**
 * Initialize sample transactions for a new demo account
 */
function initializeDemoTransactions(userId: string) {
  if (!demoTransactions[userId]) {
    demoTransactions[userId] = [];
  }

  const now = new Date();
  const sampleTransactions = [
    {
      recipient_email: 'john.doe@example.com',
      amount: 50,
      type: 'send',
      status: 'completed',
      description: 'Transfer to John Doe (john.doe@example.com) via bantucash',
      created_at: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString() // 5 days ago
    },
    {
      recipient_email: 'sarah.smith@example.com',
      amount: 25,
      type: 'send',
      status: 'completed',
      description: 'Transfer to Sarah Smith (sarah.smith@example.com) via ecocash',
      created_at: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString() // 3 days ago
    },
    {
      amount: 100,
      type: 'deposit',
      status: 'completed',
      description: 'Wallet deposit of $100',
      created_at: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString() // 2 days ago
    },
    {
      recipient_email: 'mike.johnson@example.com',
      amount: 75,
      type: 'send',
      status: 'completed',
      description: 'Transfer to Mike Johnson (mike.johnson@example.com) via bank',
      created_at: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString() // 1 day ago
    }
  ];

  sampleTransactions.forEach(txData => {
    const transaction = {
      id: `tx_${uuidv4()}`,
      user_id: userId,
      ...txData,
      updated_at: txData.created_at
    };
    demoTransactions[userId].push(transaction);
  });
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
