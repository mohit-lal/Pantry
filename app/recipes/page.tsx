import { getRecommendedRecipes } from '@/lib/recipes';
import Link from 'next/link';
import RecipeCard from './components/RecipeCard';

export default async function RecipesPage() {
  const recommendedRecipes = await getRecommendedRecipes();

  const canMakeRecipes = recommendedRecipes.filter(r => r.canMake);
  const needMoreRecipes = recommendedRecipes.filter(r => !r.canMake);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Recipes</h1>
          <p className="text-gray-600">Discover recipes you can make with your pantry items</p>
        </div>
        <Link href="/recipes/create" className="btn-primary inline-flex items-center justify-center">
          <span className="mr-2">+</span> Add Recipe
        </Link>
      </div>

      {/* Recipes You Can Make */}
      {canMakeRecipes.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-3xl">✅</span>
            <h2 className="text-2xl font-bold text-gray-900">You Can Make These!</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {canMakeRecipes.map((match) => (
              <RecipeCard key={match.recipe.id} match={match} />
            ))}
          </div>
        </div>
      )}

      {/* Recipes Needing More Ingredients */}
      {needMoreRecipes.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-3xl">📝</span>
            <h2 className="text-2xl font-bold text-gray-900">Need More Ingredients</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {needMoreRecipes.map((match) => (
              <RecipeCard key={match.recipe.id} match={match} />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {recommendedRecipes.length === 0 && (
        <div className="card p-12 text-center max-w-md mx-auto">
          <div className="text-6xl mb-4">📝</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Recipes Yet</h2>
          <p className="text-gray-600 mb-6">
            Add recipes to get personalized recommendations based on your pantry.
          </p>
          <Link href="/recipes/create" className="btn-primary inline-block">
            + Add Your First Recipe
          </Link>
        </div>
      )}
    </div>
  );
}
