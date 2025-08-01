// Shared TypeScript interfaces for the wallet application

export interface CardData {
  cardNumber: string;
  expiryDate: string;
  cvc: string;
  cardholderName: string;
  zipCode: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountType: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  balance: number;
  isVerified: boolean;
}

export interface Transaction {
  id: string;
  amount: number;
  type: 'send' | 'receive' | 'deposit' | 'withdrawal';
  status: 'pending' | 'completed' | 'failed';
  timestamp: Date;
  description?: string;
}
