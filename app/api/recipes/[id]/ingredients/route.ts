import { NextRequest, NextResponse } from 'next/server';
import {
  addRecipeIngredient,
  deleteRecipeIngredient,
  getRecipeIngredients,
} from '@/lib/recipes';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }

    const ingredients = await getRecipeIngredients(id);
    return NextResponse.json(ingredients);
  } catch (error) {
    console.error('Error fetching recipe ingredients:', error);
    return NextResponse.json(
      { error: 'Failed to fetch ingredients' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }

    const body = await request.json();
    const { pantryItemId, name, quantity, unit, optional } = body;

    if (!name || quantity === undefined || !unit) {
      return NextResponse.json(
        { error: 'Missing required fields: name, quantity, unit' },
        { status: 400 }
      );
    }

    const ingredient = await addRecipeIngredient(id, {
      pantryItemId: pantryItemId || null,
      name,
      quantity,
      unit,
      optional: optional || false,
    });

    return NextResponse.json(ingredient, { status: 201 });
  } catch (error) {
    console.error('Error adding ingredient:', error);
    return NextResponse.json(
      { error: 'Failed to add ingredient' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { ingredientId } = body;

    if (!ingredientId) {
      return NextResponse.json(
        { error: 'Missing ingredientId' },
        { status: 400 }
      );
    }

    const success = await deleteRecipeIngredient(ingredientId);
    if (!success) {
      return NextResponse.json({ error: 'Ingredient not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Ingredient deleted successfully' });
  } catch (error) {
    console.error('Error deleting ingredient:', error);
    return NextResponse.json(
      { error: 'Failed to delete ingredient' },
      { status: 500 }
    );
  }
}

