import { NextRequest, NextResponse } from 'next/server';
import { getAllLoans, createLoan } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const limit = url.searchParams.get('limit');
    const status = url.searchParams.get('status');
    const borrowerId = url.searchParams.get('borrower_id');

    let loans = await getAllLoans();
    
    // Apply filters manually
    if (status && status !== 'all') {
      loans = loans.filter(loan => loan.status === status);
    }
    
    if (borrowerId) {
      loans = loans.filter(loan => loan.borrower_id === borrowerId);
    }
    
    if (limit) {
      loans = loans.slice(0, parseInt(limit));
    }
    
    return NextResponse.json({
      success: true,
      loans
    });
  } catch (error) {
    console.error('Error fetching loans:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch loans' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      borrower_id,
      loan_type,
      principal_amount,
      interest_rate,
      term_months,
      purpose,
      notes
    } = body;

    // Validate required fields
    if (!borrower_id || !principal_amount || !interest_rate || !term_months) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate numeric values
    if (principal_amount <= 0 || interest_rate < 0 || term_months <= 0) {
      return NextResponse.json(
        { success: false, message: 'Invalid numeric values' },
        { status: 400 }
      );
    }

    const loan = await createLoan({
      borrower_id,
      loan_type_id: loan_type || 'personal',
      principal_amount: parseFloat(principal_amount),
      interest_rate: parseFloat(interest_rate),
      term_months: parseInt(term_months),
      purpose: purpose || '',
      admin_notes: notes
    });
    
    return NextResponse.json({
      success: true,
      loan,
      message: 'Loan created successfully'
    });
  } catch (error) {
    console.error('Error creating loan:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create loan' },
      { status: 500 }
    );
  }
}
