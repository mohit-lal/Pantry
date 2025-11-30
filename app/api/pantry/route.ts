import { NextRequest, NextResponse } from 'next/server';
import {
  getPantryItems,
  addPantryItem,
} from '@/lib/pantry';

export async function GET() {
  try {
    const items = await getPantryItems();
    return NextResponse.json(items);
  } catch (error) {
    console.error('Error fetching pantry items:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pantry items' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, quantity, unit, price, category, expiryDate } = body;

    if (!name || quantity === undefined || !unit) {
      return NextResponse.json(
        { error: 'Missing required fields: name, quantity, unit' },
        { status: 400 }
      );
    }

    const item = await addPantryItem({
      name,
      quantity,
      unit,
      price: price !== undefined ? price : null,
      category: category || null,
      expiryDate: expiryDate || null,
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error('Error adding pantry item:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : '';
    console.error('Error stack:', errorStack);
    return NextResponse.json(
      { error: 'Failed to add pantry item', details: errorMessage, stack: errorStack },
      { status: 500 }
    );
  }
}


