'use client';

import Link from 'next/link';
import { RecipeMatch } from '@/lib/recipes';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface RecipeCardProps {
  match: RecipeMatch;
}

export default function RecipeCard({ match }: RecipeCardProps) {
  const router = useRouter();
  const [isUsing, setIsUsing] = useState(false);
  const { recipe, matchScore, availableIngredients, totalIngredients, missingIngredients, canMake } = match;

  const handleUseRecipe = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!canMake) {
      alert('You cannot make this recipe yet. Missing ingredients:\n' + 
            missingIngredients.map(ing => `- ${ing.name}`).join('\n'));
      return;
    }

    if (!confirm(`Use this recipe and deduct ingredients from your pantry?`)) {
      return;
    }

    setIsUsing(true);
    try {
      const response = await fetch(`/api/recipes/${recipe.id}/use`, {
        method: 'POST',
      });

      if (response.ok) {
        const result = await response.json();
        alert(result.message);
        router.refresh();
      } else {
        const errorData = await response.json();
        alert(`Failed to use recipe: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error using recipe:', error);
      alert('Error using recipe');
    } finally {
      setIsUsing(false);
    }
  };

  return (
    <div className={`card p-5 group hover:scale-105 transition-all duration-300 ${
      canMake ? 'border-2 border-green-200' : ''
    }`}>
      <Link href={`/recipes/${recipe.id}`}>
        <div className="cursor-pointer mb-4">
          <div className="flex justify-between items-start mb-3">
            <h2 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors line-clamp-2">
              {recipe.name}
            </h2>
            {canMake && (
              <span className="text-2xl">✅</span>
            )}
          </div>

          {recipe.description && (
            <p className="text-gray-600 mb-3 line-clamp-2">{recipe.description}</p>
          )}

          <div className="space-y-2 mb-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Ingredients Match</span>
              <span className={`text-sm font-semibold ${
                canMake ? 'text-green-600' : 'text-orange-600'
              }`}>
                {availableIngredients}/{totalIngredients}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${
                  canMake ? 'bg-green-500' : 'bg-orange-500'
                }`}
                style={{ width: `${matchScore}%` }}
              />
            </div>
            <p className="text-xs text-gray-500">{matchScore.toFixed(0)}% match</p>
          </div>

          {missingIngredients.length > 0 && (
            <div className="mb-3 p-2 bg-orange-50 border border-orange-200 rounded-lg">
              <p className="text-xs font-semibold text-orange-800 mb-1">Missing:</p>
              <p className="text-xs text-orange-700">
                {missingIngredients.slice(0, 2).map(ing => ing.name).join(', ')}
                {missingIngredients.length > 2 && ` +${missingIngredients.length - 2} more`}
              </p>
            </div>
          )}

          {recipe.servings && (
            <p className="text-sm text-gray-500">🍽️ Serves {recipe.servings}</p>
          )}
        </div>
      </Link>

      <div className="flex gap-2 pt-4 border-t border-gray-100">
        <Link
          href={`/recipes/${recipe.id}`}
          className="flex-1 text-center bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold px-3 py-2 rounded-lg text-sm transition-all duration-200 hover:scale-105"
          onClick={(e) => e.stopPropagation()}
        >
          👁️ View
        </Link>
        {canMake && (
          <button
            onClick={handleUseRecipe}
            disabled={isUsing}
            className="flex-1 bg-green-50 hover:bg-green-100 text-green-700 font-semibold px-3 py-2 rounded-lg text-sm transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUsing ? '⏳ Using...' : '🍳 Use Recipe'}
          </button>
        )}
      </div>
    </div>
  );
}

