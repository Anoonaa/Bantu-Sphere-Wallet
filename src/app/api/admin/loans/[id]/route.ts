import { NextRequest, NextResponse } from 'next/server';
import { getAllLoans } from '@/lib/database';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const loanId = params.id;

    if (!loanId) {
      return NextResponse.json(
        { success: false, message: 'Loan ID is required' },
        { status: 400 }
      );
    }

    // Get all loans and find the specific one
    const loans = await getAllLoans();
    const loan = loans.find(l => l.id === loanId);

    if (!loan) {
      return NextResponse.json(
        { success: false, message: 'Loan not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      loan
    });
  } catch (error) {
    console.error('Error fetching loan details:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch loan details' },
      { status: 500 }
    );
  }
}
