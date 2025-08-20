import { NextRequest, NextResponse } from 'next/server';
import { mockDB } from '@/lib/mock-db';

export async function GET(request: NextRequest) {
  try {
    const borrowers = mockDB.getAllBorrowers();
    
    return NextResponse.json({
      success: true,
      borrowers
    });
  } catch (error) {
    console.error('Error fetching borrowers:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch borrowers' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      first_name,
      last_name,
      email,
      phone,
      address,
      id_number,
      employment_status,
      monthly_income,
      credit_score,
      default_interest_rate
    } = body;

    // Validate required fields
    if (!first_name || !last_name || !email || !phone || !address || !id_number) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields: first_name, last_name, email, phone, address, id_number' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email format' },
        { status: 400 }
      );
    }

    const borrower = mockDB.createBorrower({
      first_name,
      last_name,
      email,
      phone,
      address,
      id_number,
      employment_status: employment_status || 'employed',
      monthly_income: monthly_income ? parseFloat(monthly_income) : 0,
      credit_score: credit_score ? parseInt(credit_score) : undefined,
      default_interest_rate: default_interest_rate ? parseFloat(default_interest_rate) : undefined,
      status: 'active'
    });
    
    return NextResponse.json({
      success: true,
      borrower,
      message: 'Borrower created successfully'
    });
  } catch (error) {
    console.error('Error creating borrower:', error);
    
    // Handle specific error messages from mock database
    if (error instanceof Error && error.message.includes('Maximum of 3 new borrowers')) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { success: false, message: 'Failed to create borrower' },
      { status: 500 }
    );
  }
}
