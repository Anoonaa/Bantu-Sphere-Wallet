import { NextRequest, NextResponse } from 'next/server';
import { recordLoanPayment, getLoanPaymentHistory } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      loan_id,
      payment_amount,
      payment_method,
      notes
    } = body;

    // Validate required fields
    if (!loan_id || !payment_amount) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields: loan_id, payment_amount' },
        { status: 400 }
      );
    }

    // Validate payment amount
    const amount = parseFloat(payment_amount);
    if (isNaN(amount) || amount <= 0) {
      return NextResponse.json(
        { success: false, message: 'Invalid payment amount' },
        { status: 400 }
      );
    }

    const payment = await recordLoanPayment({
      loan_id,
      payment_amount: amount,
      payment_method: payment_method || 'wallet',
      notes
    });
    
    return NextResponse.json({
      success: true,
      payment,
      message: 'Payment recorded successfully'
    });
  } catch (error) {
    console.error('Error recording payment:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to record payment' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const loanId = url.searchParams.get('loan_id');

    if (!loanId) {
      return NextResponse.json(
        { success: false, message: 'Missing loan_id parameter' },
        { status: 400 }
      );
    }

    const payments = await getLoanPaymentHistory(loanId);
    
    return NextResponse.json({
      success: true,
      payments
    });
  } catch (error) {
    console.error('Error fetching payment history:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch payment history' },
      { status: 500 }
    );
  }
}
