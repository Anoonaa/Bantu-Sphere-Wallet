// Simple in-memory user database for demo purposes
// In production, this would be a real database

export interface User {
  id: string;
  email: string;
  password: string; // In production, this should be hashed
  name: string;
  stripeCustomerId?: string;
  balance: number; // Demo balance in cents
  createdAt: Date;
}

// Demo users for testing
const users: User[] = [
  {
    id: '1',
    email: 'demo@bantu-sphere.com',
    password: 'demo123', // In production, use proper hashing
    name: 'Demo User',
    balance: 50000, // $500.00 in cents
    createdAt: new Date(),
  },
  {
    id: '2',
    email: 'test@bantu-sphere.com',
    password: 'test123',
    name: 'Test User',
    balance: 25000, // $250.00 in cents
    createdAt: new Date(),
  }
];

export const findUserByEmail = (email: string): User | undefined => {
  return users.find(user => user.email === email);
};

export const findUserById = (id: string): User | undefined => {
  return users.find(user => user.id === id);
};

export const validatePassword = (user: User, password: string): boolean => {
  // In production, use proper password hashing comparison
  return user.password === password;
};

export const updateUserBalance = (userId: string, newBalance: number): boolean => {
  const userIndex = users.findIndex(user => user.id === userId);
  if (userIndex !== -1) {
    users[userIndex].balance = newBalance;
    return true;
  }
  return false;
};

export const getAllUsers = (): User[] => {
  return users;
};
