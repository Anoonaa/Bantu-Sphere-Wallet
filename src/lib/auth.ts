// Database-backed authentication system
import { authenticateUser, getUserById } from './database'

export interface User {
  id: string;
  email: string;
  name: string;
  balance: number;
}

// Authentication functions using database
export async function findUserByCredentials(email: string, password: string): Promise<User | null> {
  try {
    const user = await authenticateUser(email, password)
    if (!user) return null

    // Get wallet balance
    const { getUserWallet } = await import('./database')
    const wallet = await getUserWallet(user.id)
    
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      balance: wallet?.balance || 0
    }
  } catch (error) {
    console.error('Authentication error:', error)
    return null
  }
}

export async function findUserById(id: string): Promise<User | null> {
  try {
    const user = await getUserById(id)
    if (!user) return null

    // Get wallet balance
    const { getUserWallet } = await import('./database')
    const wallet = await getUserWallet(user.id)
    
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      balance: wallet?.balance || 0
    }
  } catch (error) {
    console.error('User lookup error:', error)
    return null
  }
}

// Legacy functions for backward compatibility
export const findUserByEmail = async (email: string): Promise<User | undefined> => {
  const user = await findUserByCredentials(email, '')
  return user || undefined
}

export const validatePassword = async (user: User, password: string): Promise<boolean> => {
  const validUser = await findUserByCredentials(user.email, password)
  return validUser !== null
}

export const updateUserBalance = async (userId: string, newBalance: number): Promise<boolean> => {
  try {
    const { getUserWallet, updateWalletBalance } = await import('./database')
    const wallet = await getUserWallet(userId)
    if (!wallet) return false
    
    await updateWalletBalance(wallet.id, newBalance)
    return true
  } catch (error) {
    console.error('Balance update error:', error)
    return false
  }
}
