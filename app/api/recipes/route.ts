import { NextRequest, NextResponse } from 'next/server';
import { getRecipes, addRecipe } from '@/lib/recipes';

export async function GET() {
  try {
    const recipes = await getRecipes();
    return NextResponse.json(recipes);
  } catch (error) {
    console.error('Error fetching recipes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch recipes' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, instructions, servings, prepTime, cookTime } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'Missing required field: name' },
        { status: 400 }
      );
    }

    const recipe = await addRecipe({
      name,
      description: description || null,
      instructions: instructions || null,
      servings: servings || null,
      prepTime: prepTime || null,
      cookTime: cookTime || null,
    });

    return NextResponse.json(recipe, { status: 201 });
  } catch (error) {
    console.error('Error adding recipe:', error);
    return NextResponse.json(
      { error: 'Failed to add recipe' },
      { status: 500 }
    );
  }
}


