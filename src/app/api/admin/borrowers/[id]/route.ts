import { NextRequest, NextResponse } from 'next/server';
import { mockDB } from '@/lib/mock-db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: borrowerId } = await params;

    if (!borrowerId) {
      return NextResponse.json(
        { success: false, message: 'Borrower ID is required' },
        { status: 400 }
      );
    }

    const borrower = mockDB.getBorrowerById(borrowerId);

    if (!borrower) {
      return NextResponse.json(
        { success: false, message: 'Borrower not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      borrower
    });

  } catch (error) {
    console.error('Error fetching borrower:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch borrower details' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: borrowerId } = await params;
    const updates = await request.json();

    if (!borrowerId) {
      return NextResponse.json(
        { success: false, message: 'Borrower ID is required' },
        { status: 400 }
      );
    }

    // In a real application, you would update the borrower in the database
    // For demo purposes, we'll just return success
    
    return NextResponse.json({
      success: true,
      message: 'Borrower updated successfully'
    });

  } catch (error) {
    console.error('Error updating borrower:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update borrower' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: borrowerId } = await params;

    if (!borrowerId) {
      return NextResponse.json(
        { success: false, message: 'Borrower ID is required' },
        { status: 400 }
      );
    }

    // In a real application, you would:
    // 1. Check if borrower has active loans
    // 2. Prevent deletion if loans exist
    // 3. Soft delete or archive the borrower record
    
    return NextResponse.json({
      success: true,
      message: 'Borrower deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting borrower:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete borrower' },
      { status: 500 }
    );
  }
}
