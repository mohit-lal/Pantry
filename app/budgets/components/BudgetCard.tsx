'use client';

import Link from 'next/link';
import { BudgetStatus } from '@/lib/budgets';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface BudgetCardProps {
  status: BudgetStatus;
}

export default function BudgetCard({ status }: BudgetCardProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const { budget, spent, remaining, percentage, isOverBudget } = status;

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!confirm(`Are you sure you want to delete the budget "${budget.name}"?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/budgets/${budget.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        router.refresh();
      } else {
        alert('Failed to delete budget');
      }
    } catch (error) {
      console.error('Error deleting budget:', error);
      alert('Error deleting budget');
    } finally {
      setIsDeleting(false);
    }
  };

  const getProgressColor = () => {
    if (isOverBudget) return 'bg-red-500';
    if (percentage >= 80) return 'bg-orange-500';
    if (percentage >= 50) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const startDate = new Date(budget.startDate);
  const endDate = new Date(budget.endDate);

  return (
    <div className="card p-6">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-900 mb-1">{budget.name}</h3>
          {budget.category && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold">
              🏷️ {budget.category}
            </span>
          )}
        </div>
        <span className="text-sm text-gray-500 capitalize">{budget.budgetType}</span>
      </div>

      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-600">Budget: ${budget.amount.toFixed(2)}</span>
          <span className={`text-sm font-bold ${isOverBudget ? 'text-red-600' : 'text-gray-900'}`}>
            {percentage.toFixed(1)}% used
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
          <div
            className={`h-3 rounded-full transition-all ${getProgressColor()}`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Spent: <span className="font-semibold">${spent.toFixed(2)}</span></span>
          <span className={remaining >= 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
            {remaining >= 0 ? 'Remaining' : 'Over by'}: ${Math.abs(remaining).toFixed(2)}
          </span>
        </div>
      </div>

      <div className="text-xs text-gray-500 mb-4">
        {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
      </div>

      {isOverBudget && (
        <div className="mb-4 p-2 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-800 font-semibold">⚠️ Over Budget!</p>
        </div>
      )}

      <div className="flex gap-2 pt-4 border-t border-gray-100">
        <Link
          href={`/budgets/${budget.id}/edit`}
          className="flex-1 text-center bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold px-3 py-2 rounded-lg text-sm transition-all duration-200 hover:scale-105"
        >
          ✏️ Edit
        </Link>
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="flex-1 bg-red-50 hover:bg-red-100 text-red-700 font-semibold px-3 py-2 rounded-lg text-sm transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isDeleting ? '⏳ Deleting...' : '🗑️ Delete'}
        </button>
      </div>
    </div>
  );
}

