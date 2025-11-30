import { NextResponse } from 'next/server';
import { getAllBudgetStatuses, getCategorySpending } from '@/lib/budgets';

export async function GET() {
  try {
    const statuses = await getAllBudgetStatuses();
    const categorySpending = await getCategorySpending();
    
    return NextResponse.json({
      budgets: statuses,
      categorySpending,
    });
  } catch (error) {
    console.error('Error fetching budget statuses:', error);
    return NextResponse.json(
      { error: 'Failed to fetch budget statuses' },
      { status: 500 }
    );
  }
}

