import { NextRequest, NextResponse } from 'next/server';
import { getLoanPortfolioStats } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const stats = await getLoanPortfolioStats();
    
    return NextResponse.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Error fetching loan stats:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch loan statistics' },
      { status: 500 }
    );
  }
}
