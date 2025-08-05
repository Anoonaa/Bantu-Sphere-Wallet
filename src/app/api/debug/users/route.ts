import { NextRequest, NextResponse } from "next/server";
import { createClient } from '@supabase/supabase-js';

// Create admin client for debugging
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'your_supabase_project_url',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'your_supabase_service_role_key',
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

export async function GET(request: NextRequest) {
  try {
    // Get all users and their wallets (for debugging only)
    const { data: users, error: usersError } = await supabaseAdmin
      .from('users')
      .select(`
        id,
        email,
        name,
        created_at,
        wallets (
          id,
          balance,
          currency,
          created_at
        )
      `)
      .order('created_at', { ascending: false });

    if (usersError) {
      console.error('Error fetching users:', usersError);
      return NextResponse.json({ error: usersError.message }, { status: 500 });
    }

    // Get recent transactions
    const { data: transactions, error: transactionsError } = await supabaseAdmin
      .from('transactions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    if (transactionsError) {
      console.error('Error fetching transactions:', transactionsError);
      return NextResponse.json({ error: transactionsError.message }, { status: 500 });
    }

    return NextResponse.json({
      users: users || [],
      recentTransactions: transactions || [],
      totalUsers: users?.length || 0,
      totalTransactions: transactions?.length || 0
    });
  } catch (error) {
    console.error('Debug endpoint error:', error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
