import { NextRequest, NextResponse } from 'next/server';
import {
  getBudgets,
  addBudget,
} from '@/lib/budgets';

export async function GET() {
  try {
    const budgets = await getBudgets();
    return NextResponse.json(budgets);
  } catch (error) {
    console.error('Error fetching budgets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch budgets' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, amount, category, startDate, endDate, budgetType } = body;

    if (!name || amount === undefined || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Missing required fields: name, amount, startDate, endDate' },
        { status: 400 }
      );
    }

    const budget = await addBudget({
      name,
      amount,
      category: category || null,
      startDate,
      endDate,
      budgetType: budgetType || 'monthly',
    });

    return NextResponse.json(budget, { status: 201 });
  } catch (error) {
    console.error('Error adding budget:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to add budget', details: errorMessage },
      { status: 500 }
    );
  }
}

