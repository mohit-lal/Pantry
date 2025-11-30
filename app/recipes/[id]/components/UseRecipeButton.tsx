'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface UseRecipeButtonProps {
  recipeId: number;
}

export default function UseRecipeButton({ recipeId }: UseRecipeButtonProps) {
  const router = useRouter();
  const [isUsing, setIsUsing] = useState(false);

  const handleUseRecipe = async () => {
    if (!confirm('Use this recipe and deduct ingredients from your pantry?')) {
      return;
    }

    setIsUsing(true);
    try {
      const response = await fetch(`/api/recipes/${recipeId}/use`, {
        method: 'POST',
      });

      if (response.ok) {
        const result = await response.json();
        alert(result.message);
        router.push('/pantry');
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
    <button
      onClick={handleUseRecipe}
      disabled={isUsing}
      className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
    >
      {isUsing ? (
        <>
          <span className="mr-2">⏳</span>Using Recipe...
        </>
      ) : (
        <>
          <span className="mr-2">🍳</span>Use Recipe
        </>
      )}
    </button>
  );
}

