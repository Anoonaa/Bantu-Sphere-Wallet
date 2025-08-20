import { NextRequest, NextResponse } from 'next/server';
import { mockDB } from '@/lib/mock-db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: loanId } = await params;

    if (!loanId) {
      return NextResponse.json(
        { success: false, message: 'Loan ID is required' },
        { status: 400 }
      );
    }

    // Get loan from mock database
    const loan = mockDB.getLoanById(loanId);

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
