import { NextRequest, NextResponse } from 'next/server';
import { getAllLoans, getAllBorrowers } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const email = url.searchParams.get('email');

    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Email parameter is required' },
        { status: 400 }
      );
    }

    // Find borrower by email
    const borrowers = await getAllBorrowers();
    const borrower = borrowers.find(b => b.email.toLowerCase() === email.toLowerCase());

    if (!borrower) {
      return NextResponse.json({
        success: true,
        loans: [],
        message: 'No borrower found with this email'
      });
    }

    // Get loans for this borrower
    const allLoans = await getAllLoans();
    const borrowerLoans = allLoans.filter(loan => loan.borrower.email.toLowerCase() === email.toLowerCase());
    
    return NextResponse.json({
      success: true,
      loans: borrowerLoans,
      borrower: {
        id: borrower.id,
        first_name: borrower.first_name,
        last_name: borrower.last_name,
        email: borrower.email
      }
    });
  } catch (error) {
    console.error('Error fetching borrower loans:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch borrower loans' },
      { status: 500 }
    );
  }
}
