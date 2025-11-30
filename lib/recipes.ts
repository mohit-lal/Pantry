import { getDatabase, saveDatabase } from './db';
import { getPantryItems, updatePantryItem } from './pantry';

export interface RecipeIngredient {
  id: number;
  recipeId: number;
  pantryItemId: number | null;
  name: string;
  quantity: number;
  unit: string;
  optional: boolean;
}

export interface Recipe {
  id: number;
  name: string;
  description: string | null;
  instructions: string | null;
  servings: number | null;
  prepTime: number | null;
  cookTime: number | null;
  createdAt: string;
  updatedAt: string;
  ingredients?: RecipeIngredient[];
}

export interface CreateRecipeInput {
  name: string;
  description: string | null;
  instructions: string | null;
  servings: number | null;
  prepTime: number | null;
  cookTime: number | null;
}

export interface RecipeMatch {
  recipe: Recipe;
  matchScore: number;
  availableIngredients: number;
  totalIngredients: number;
  missingIngredients: RecipeIngredient[];
  canMake: boolean;
}

function rowToRecipe(row: any[]): Recipe {
  return {
    id: row[0],
    name: row[1],
    description: row[2] || null,
    instructions: row[3] || null,
    servings: row[4] || null,
    prepTime: row[5] || null,
    cookTime: row[6] || null,
    createdAt: row[7],
    updatedAt: row[8],
  };
}

function rowToIngredient(row: any[]): RecipeIngredient {
  return {
    id: row[0],
    recipeId: row[1],
    pantryItemId: row[2] || null,
    name: row[3],
    quantity: row[4],
    unit: row[5],
    optional: row[6] === 1,
  };
}

export async function getRecipes(): Promise<Recipe[]> {
  const db = await getDatabase();
  const result = db.exec('SELECT * FROM recipes ORDER BY createdAt DESC');
  if (result.length === 0) return [];
  const recipes = result[0].values.map(rowToRecipe);
  
  // Load ingredients for each recipe
  for (const recipe of recipes) {
    recipe.ingredients = await getRecipeIngredients(recipe.id);
  }
  
  return recipes;
}

export async function getRecipeById(id: number): Promise<Recipe | null> {
  const db = await getDatabase();
  const stmt = db.prepare('SELECT * FROM recipes WHERE id = ?');
  stmt.bind([id]);
  if (stmt.step()) {
    const row = stmt.getAsObject() as any;
    const recipe: Recipe = {
      id: row.id,
      name: row.name,
      description: row.description || null,
      instructions: row.instructions || null,
      servings: row.servings || null,
      prepTime: row.prepTime || null,
      cookTime: row.cookTime || null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
    
    // Load ingredients
    const ingredients = await getRecipeIngredients(id);
    recipe.ingredients = ingredients;
    
    return recipe;
  }
  return null;
}

export async function getRecipeIngredients(recipeId: number): Promise<RecipeIngredient[]> {
  const db = await getDatabase();
  const stmt = db.prepare('SELECT * FROM recipe_ingredients WHERE recipeId = ?');
  stmt.bind([recipeId]);
  const ingredients: RecipeIngredient[] = [];
  
  while (stmt.step()) {
    const row = stmt.getAsObject() as any;
    ingredients.push({
      id: row.id,
      recipeId: row.recipeId,
      pantryItemId: row.pantryItemId || null,
      name: row.name,
      quantity: row.quantity,
      unit: row.unit,
      optional: row.optional === 1,
    });
  }
  stmt.free();
  
  return ingredients;
}

export async function addRecipeIngredient(
  recipeId: number,
  ingredient: {
    pantryItemId: number | null;
    name: string;
    quantity: number;
    unit: string;
    optional?: boolean;
  }
): Promise<RecipeIngredient> {
  const db = await getDatabase();
  const stmt = db.prepare(`
    INSERT INTO recipe_ingredients (recipeId, pantryItemId, name, quantity, unit, optional)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  
  stmt.run([
    recipeId,
    ingredient.pantryItemId || null,
    ingredient.name,
    ingredient.quantity,
    ingredient.unit,
    ingredient.optional ? 1 : 0,
  ]);
  stmt.free();
  saveDatabase();

  const lastIdResult = db.exec('SELECT last_insert_rowid() as id');
  const lastId = lastIdResult[0].values[0][0] as number;

  const selectStmt = db.prepare('SELECT * FROM recipe_ingredients WHERE id = ?');
  selectStmt.bind([lastId]);
  if (selectStmt.step()) {
    const row = selectStmt.getAsObject() as any;
    selectStmt.free();
    return {
      id: row.id,
      recipeId: row.recipeId,
      pantryItemId: row.pantryItemId || null,
      name: row.name,
      quantity: row.quantity,
      unit: row.unit,
      optional: row.optional === 1,
    };
  }
  selectStmt.free();
  throw new Error('Failed to retrieve created ingredient');
}

export async function deleteRecipeIngredient(id: number): Promise<boolean> {
  const db = await getDatabase();
  const stmt = db.prepare('DELETE FROM recipe_ingredients WHERE id = ?');
  stmt.run([id]);
  const changes = db.getRowsModified();
  stmt.free();
  saveDatabase();
  return changes > 0;
}

export async function addRecipe(input: CreateRecipeInput): Promise<Recipe> {
  const db = await getDatabase();
  const stmt = db.prepare(`
    INSERT INTO recipes (name, description, instructions, servings, prepTime, cookTime, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);
  
  stmt.run([
    input.name,
    input.description || null,
    input.instructions || null,
    input.servings || null,
    input.prepTime || null,
    input.cookTime || null,
  ]);
  stmt.free();
  saveDatabase();

  // Get the last inserted ID
  const lastIdResult = db.exec('SELECT last_insert_rowid() as id');
  const lastId = lastIdResult[0].values[0][0] as number;

  const recipe = await getRecipeById(lastId);
  if (!recipe) {
    throw new Error('Failed to retrieve created recipe');
  }
  return recipe;
}

export async function updateRecipe(
  id: number,
  input: Partial<CreateRecipeInput>
): Promise<Recipe | null> {
  const db = await getDatabase();
  
  const updates: string[] = [];
  const values: any[] = [];

  if (input.name !== undefined) {
    updates.push('name = ?');
    values.push(input.name);
  }
  if (input.description !== undefined) {
    updates.push('description = ?');
    values.push(input.description);
  }
  if (input.instructions !== undefined) {
    updates.push('instructions = ?');
    values.push(input.instructions);
  }
  if (input.servings !== undefined) {
    updates.push('servings = ?');
    values.push(input.servings);
  }
  if (input.prepTime !== undefined) {
    updates.push('prepTime = ?');
    values.push(input.prepTime);
  }
  if (input.cookTime !== undefined) {
    updates.push('cookTime = ?');
    values.push(input.cookTime);
  }

  if (updates.length === 0) {
    return await getRecipeById(id);
  }

  updates.push("updatedAt = datetime('now')");
  values.push(id);

  const stmt = db.prepare(`
    UPDATE recipes
    SET ${updates.join(', ')}
    WHERE id = ?
  `);

  stmt.run(values);
  stmt.free();
  saveDatabase();
  return await getRecipeById(id);
}

// Recipe Recommender - matches recipes with pantry items
export async function getRecommendedRecipes(): Promise<RecipeMatch[]> {
  const recipes = await getRecipes();
  const pantryItems = await getPantryItems();
  
  // Create a map of pantry items by name (case-insensitive)
  const pantryMap = new Map<string, { id: number; quantity: number; unit: string }>();
  pantryItems.forEach(item => {
    const key = item.name.toLowerCase().trim();
    pantryMap.set(key, {
      id: item.id,
      quantity: item.quantity,
      unit: item.unit,
    });
  });

  const matches: RecipeMatch[] = [];

  for (const recipe of recipes) {
    const ingredients = await getRecipeIngredients(recipe.id);
    if (ingredients.length === 0) continue;

    let availableCount = 0;
    const missingIngredients: RecipeIngredient[] = [];

    for (const ingredient of ingredients) {
      if (ingredient.optional) {
        availableCount++;
        continue;
      }

      // Try to find matching pantry item
      const ingredientName = ingredient.name.toLowerCase().trim();
      let found = false;

      for (const [pantryKey, pantryItem] of pantryMap.entries()) {
        // Check if names match (fuzzy matching)
        if (pantryKey.includes(ingredientName) || ingredientName.includes(pantryKey)) {
          // Check if quantity is sufficient
          if (pantryItem.quantity >= ingredient.quantity) {
            availableCount++;
            found = true;
            break;
          }
        }
      }

      if (!found) {
        missingIngredients.push(ingredient);
      }
    }

    const matchScore = (availableCount / ingredients.length) * 100;
    const canMake = missingIngredients.length === 0 || 
                   missingIngredients.every(ing => ing.optional);

    matches.push({
      recipe,
      matchScore,
      availableIngredients: availableCount,
      totalIngredients: ingredients.length,
      missingIngredients,
      canMake,
    });
  }

  // Sort by match score (highest first), then by canMake
  return matches.sort((a, b) => {
    if (a.canMake !== b.canMake) {
      return a.canMake ? -1 : 1;
    }
    return b.matchScore - a.matchScore;
  });
}

// Use a recipe - deduct quantities from pantry
export async function useRecipe(recipeId: number): Promise<{ success: boolean; message: string }> {
  const recipe = await getRecipeById(recipeId);
  if (!recipe || !recipe.ingredients || recipe.ingredients.length === 0) {
    return { success: false, message: 'Recipe not found or has no ingredients' };
  }

  const pantryItems = await getPantryItems();
  const pantryMap = new Map<number, { quantity: number; unit: string; name: string }>();
  pantryItems.forEach(item => {
    pantryMap.set(item.id, {
      quantity: item.quantity,
      unit: item.unit,
      name: item.name,
    });
  });

  const deductedItems: string[] = [];
  const failedItems: string[] = [];

  for (const ingredient of recipe.ingredients) {
    if (ingredient.optional) continue;

    // Find matching pantry item
    let pantryItemId: number | null = null;
    
    if (ingredient.pantryItemId) {
      pantryItemId = ingredient.pantryItemId;
    } else {
      // Try to find by name
      const ingredientName = ingredient.name.toLowerCase().trim();
      for (const [id, pantryItem] of pantryMap.entries()) {
        const pantryName = pantryItem.name.toLowerCase().trim();
        if (pantryName.includes(ingredientName) || ingredientName.includes(pantryName)) {
          pantryItemId = id;
          break;
        }
      }
    }

    if (pantryItemId) {
      const pantryItem = pantryMap.get(pantryItemId);
      if (pantryItem && pantryItem.quantity >= ingredient.quantity) {
        const newQuantity = pantryItem.quantity - ingredient.quantity;
        await updatePantryItem(pantryItemId, { quantity: newQuantity });
        deductedItems.push(`${ingredient.name} (${ingredient.quantity} ${ingredient.unit})`);
      } else {
        failedItems.push(`${ingredient.name} - insufficient quantity`);
      }
    } else {
      failedItems.push(`${ingredient.name} - not found in pantry`);
    }
  }

  if (failedItems.length > 0) {
    return {
      success: false,
      message: `Some ingredients could not be deducted:\n${failedItems.join('\n')}`,
    };
  }

  return {
    success: true,
    message: `Successfully used recipe! Deducted:\n${deductedItems.join('\n')}`,
  };
}

export async function deleteRecipe(id: number): Promise<boolean> {
  const db = await getDatabase();
  const stmt = db.prepare('DELETE FROM recipes WHERE id = ?');
  stmt.run([id]);
  const changes = db.getRowsModified();
  stmt.free();
  saveDatabase();
  return changes > 0;
}


