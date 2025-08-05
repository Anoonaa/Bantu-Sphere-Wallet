import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function GET() {
  try {
    // Create a service role client to bypass RLS
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // Test 1: Check if we can connect to database
    const { data: connectionTest, error: connectionError } = await supabaseAdmin
      .from('users')
      .select('count')
      .limit(1)

    if (connectionError) {
      return NextResponse.json({
        success: false,
        error: 'Database connection failed',
        details: connectionError
      })
    }

    // Test 2: List all users
    const { data: users, error: usersError } = await supabaseAdmin
      .from('users')
      .select('*')

    if (usersError) {
      return NextResponse.json({
        success: false,
        error: 'Failed to fetch users',
        details: usersError
      })
    }

    // Test 3: Try to authenticate demo user directly
    const { data: demoAuth, error: demoError } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('email', 'demo@bantu-sphere.com')
      .eq('password_hash', 'demo123')
      .single()

    // Test 4: Try to authenticate test user directly  
    const { data: testAuth, error: testError } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('email', 'test@bantu-sphere.com')
      .eq('password_hash', 'test123')
      .single()

    return NextResponse.json({
      success: true,
      tests: {
        connection: 'OK',
        usersCount: users?.length || 0,
        users: users?.map(u => ({ id: u.id, email: u.email, name: u.name, password_hash: u.password_hash })) || [],
        demoAuth: demoAuth ? 'SUCCESS' : 'FAILED',
        demoError: demoError?.message || null,
        testAuth: testAuth ? 'SUCCESS' : 'FAILED', 
        testError: testError?.message || null
      }
    })

  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: 'Unexpected error',
      details: error.message
    })
  }
}
