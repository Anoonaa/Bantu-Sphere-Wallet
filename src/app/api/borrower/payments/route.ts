import { NextRequest, NextResponse } from 'next/server';
import { getAllLoans, getAllBorrowers } from '../../../../lib/database';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { loan_id, payment_amount, payment_method, card_data } = body;

    if (!loan_id || !payment_amount) {
      return NextResponse.json(
        { success: false, message: 'Loan ID and payment amount are required' },
        { status: 400 }
      );
    }

    const amount = parseFloat(payment_amount);
    if (isNaN(amount) || amount <= 0) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid payment amount' },
        { status: 400 }
      );
    }

    // Get loan details
    const allLoans = await getAllLoans();
    const loan = allLoans.find(l => l.id === loan_id);

    if (!loan) {
      return NextResponse.json(
        { success: false, message: 'Loan not found' },
        { status: 404 }
      );
    }

    if (loan.status !== 'active') {
      return NextResponse.json(
        { success: false, message: 'Cannot make payments on inactive loans' },
        { status: 400 }
      );
    }

    // Validate payment amount
    if (amount > loan.balance_remaining + 100) { // Allow small overpayment
      return NextResponse.json(
        { success: false, message: 'Payment amount exceeds loan balance' },
        { status: 400 }
      );
    }

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 1000));

    // In a real application, you would:
    // 1. Process the payment with payment processor
    // 2. Update the loan balance in the database
    // 3. Create a payment record
    // 4. Send confirmation emails
    // 5. Update borrower payment history

    // For demo purposes, we'll simulate success
    const paymentResult = {
      id: `pay_${Date.now()}`,
      loan_id,
      payment_amount: amount,
      payment_method,
      payment_date: new Date().toISOString(),
      status: 'completed',
      transaction_id: `txn_${Math.random().toString(36).substr(2, 9)}`
    };

    return NextResponse.json({
      success: true,
      payment: paymentResult,
      message: 'Payment processed successfully'
    });

  } catch (error) {
    console.error('Error processing borrower payment:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to process payment' },
      { status: 500 }
    );
  }
}
