# 🗄️ Database Implementation Plan

## Phase 1: Supabase Setup (30 minutes)

### 1. Install Dependencies
```bash
npm install @supabase/supabase-js
npm install @supabase/ssr # For Next.js App Router
```

### 2. Database Schema
```sql
-- Users table (extends Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  PRIMARY KEY (id)
);

-- Wallets table
CREATE TABLE public.wallets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  balance DECIMAL(12,2) DEFAULT 0.00,
  currency TEXT DEFAULT 'USD',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Bank accounts table
CREATE TABLE public.bank_accounts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  bank_name TEXT NOT NULL,
  account_number TEXT NOT NULL, -- Encrypted/masked
  account_type TEXT NOT NULL, -- 'checking', 'savings'
  routing_number TEXT, -- Encrypted
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Transactions table
CREATE TABLE public.transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'send', 'receive', 'deposit', 'withdrawal'
  amount DECIMAL(12,2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'cancelled'
  description TEXT,
  recipient_email TEXT,
  sender_email TEXT,
  stripe_payment_intent_id TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE
);

-- QR payments table
CREATE TABLE public.qr_payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount DECIMAL(12,2) NOT NULL,
  description TEXT,
  qr_code_data TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE,
  used_at TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'active', -- 'active', 'used', 'expired'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
```

## Phase 2: Authentication Migration (45 minutes)

### Replace Current Auth System
- Remove current JWT implementation
- Integrate Supabase Auth
- Update login/signup pages
- Add row-level security (RLS) policies

## Phase 3: Core Features Implementation (2 hours)

### 1. Real Balance Management
```typescript
// lib/supabase/wallet.ts
export const getUserBalance = async (userId: string) => {
  const { data, error } = await supabase
    .from('wallets')
    .select('balance')
    .eq('user_id', userId)
    .single();
  
  return data?.balance || 0;
};

export const updateBalance = async (userId: string, amount: number, type: 'add' | 'subtract') => {
  // Transaction logic with proper error handling
};
```

### 2. Real Transaction History
```typescript
// lib/supabase/transactions.ts
export const getUserTransactions = async (userId: string, limit = 50) => {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  
  return data || [];
};
```

### 3. Bank Account Management
```typescript
// lib/supabase/bank-accounts.ts
export const getUserBankAccounts = async (userId: string) => {
  const { data, error } = await supabase
    .from('bank_accounts')
    .select('*')
    .eq('user_id', userId)
    .order('is_default', { ascending: false });
  
  return data || [];
};
```

## Phase 4: Navigation Bar Authentication (15 minutes)

### Hide Navbar Until Login
```typescript
// components/Header.tsx
const Header = () => {
  const { user } = useUser(); // Supabase hook
  
  if (!user) return null; // Hide navbar when not logged in
  
  return (
    // Normal navbar
  );
};
```

## Phase 5: QR Code Scanner (1 hour)

### Real QR Scanner Implementation
```bash
npm install qr-scanner
```

```typescript
// components/QRScanner.tsx
import QrScanner from 'qr-scanner';

const QRScanner = ({ onScan }: { onScan: (data: string) => void }) => {
  // Real camera integration
  // QR code scanning logic
  // Payment processing from scanned data
};
```

## Implementation Priority

### ⚡ **Quick Wins (Today - 3-4 hours)**
1. ✅ Fix confirmation dialog (10 minutes)
2. 🗄️ Setup Supabase project (30 minutes)
3. 🔐 Navbar authentication fix (15 minutes)
4. 💾 Database schema creation (30 minutes)
5. 👤 User profile persistence (45 minutes)
6. 💰 Real balance management (1 hour)

### 🚀 **Next Session (Tomorrow)**
1. 📊 Transaction history with real data
2. 🏦 Bank account persistence
3. 📱 QR scanner implementation
4. 📈 Analytics with real data
5. 🔄 Real-time updates

## Environment Variables Needed
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## Benefits of This Approach
- ✅ **Fast Setup**: 30 minutes to working database
- ✅ **Production Ready**: PostgreSQL with backups
- ✅ **Real-time**: Live balance updates
- ✅ **Secure**: Built-in RLS and auth
- ✅ **Scalable**: Handles millions of transactions
- ✅ **Free Tier**: No cost to start
