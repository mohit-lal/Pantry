import { getRecipeById } from '@/lib/recipes';
import { getRecommendedRecipes } from '@/lib/recipes';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import UseRecipeButton from './components/UseRecipeButton';

interface RecipeDetailPageProps {
  params: {
    id: string;
  };
}

export default async function RecipeDetailPage({
  params,
}: RecipeDetailPageProps) {
  const id = parseInt(params.id);
  if (isNaN(id)) {
    notFound();
  }

  const recipe = await getRecipeById(id);
  if (!recipe) {
    notFound();
  }

  // Get match info for this recipe
  const recommendations = await getRecommendedRecipes();
  const match = recommendations.find(r => r.recipe.id === id);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Link
        href="/recipes"
        className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6 font-medium transition-colors group"
      >
        <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span>
        Back to Recipes
      </Link>

      <div className="card p-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 mb-8 pb-6 border-b-2 border-gray-100">
          <div className="flex-1">
            <h1 className="text-4xl font-bold text-gray-900 mb-3">{recipe.name}</h1>
            {match && (
              <div className="flex items-center gap-4 mb-2">
                {match.canMake ? (
                  <span className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-lg font-semibold">
                    <span>✅</span> You Can Make This!
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-800 rounded-lg font-semibold">
                    <span>⚠️</span> Missing {match.missingIngredients.length} ingredient(s)
                  </span>
                )}
                <span className="text-sm text-gray-600">
                  {match.availableIngredients}/{match.totalIngredients} ingredients available
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Recipe Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {recipe.servings && (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">🍽️</span>
                <h3 className="text-sm font-semibold text-gray-500 uppercase">Servings</h3>
              </div>
              <p className="text-2xl font-bold text-gray-900">{recipe.servings}</p>
            </div>
          )}
          {recipe.prepTime && (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">⏱️</span>
                <h3 className="text-sm font-semibold text-gray-500 uppercase">Prep Time</h3>
              </div>
              <p className="text-2xl font-bold text-gray-900">{recipe.prepTime} min</p>
            </div>
          )}
          {recipe.cookTime && (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">🔥</span>
                <h3 className="text-sm font-semibold text-gray-500 uppercase">Cook Time</h3>
              </div>
              <p className="text-2xl font-bold text-gray-900">{recipe.cookTime} min</p>
            </div>
          )}
        </div>

        {recipe.description && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Description</h2>
            <p className="text-gray-700 leading-relaxed">{recipe.description}</p>
          </div>
        )}

        {/* Ingredients */}
        {recipe.ingredients && recipe.ingredients.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Ingredients</h2>
            <div className="space-y-2">
              {recipe.ingredients.map((ingredient, index) => {
                const isAvailable = match?.canMake || 
                  !match?.missingIngredients.some(mi => mi.id === ingredient.id);
                return (
                  <div
                    key={ingredient.id || index}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      isAvailable
                        ? 'bg-green-50 border-green-200'
                        : 'bg-orange-50 border-orange-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {isAvailable ? (
                        <span className="text-green-600">✅</span>
                      ) : (
                        <span className="text-orange-600">❌</span>
                      )}
                      <span className="font-medium text-gray-900">
                        {ingredient.name}
                        {ingredient.optional && (
                          <span className="text-xs text-gray-500 ml-1">(optional)</span>
                        )}
                      </span>
                    </div>
                    <span className="text-gray-600">
                      {ingredient.quantity} {ingredient.unit}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Instructions */}
        {recipe.instructions && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Instructions</h2>
            <div className="prose max-w-none">
              <p className="text-gray-700 whitespace-pre-line leading-relaxed">
                {recipe.instructions}
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t-2 border-gray-100">
          {match && match.canMake && (
            <UseRecipeButton recipeId={recipe.id} />
          )}
          <Link
            href={`/recipes/${recipe.id}/edit`}
            className="btn-primary flex-1 text-center"
          >
            ✏️ Edit Recipe
          </Link>
          <Link
            href="/recipes"
            className="btn-secondary flex-1 text-center"
          >
            ← Back to Recipes
          </Link>
        </div>
      </div>
    </div>
  );
}

