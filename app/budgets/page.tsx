import { getAllBudgetStatuses, getCategorySpending } from '@/lib/budgets';
import Link from 'next/link';
import BudgetCard from './components/BudgetCard';
import CategorySpendingChart from './components/CategorySpendingChart';

export default async function BudgetsPage() {
  const budgetStatuses = await getAllBudgetStatuses();
  const categorySpending = await getCategorySpending();

  const totalBudget = budgetStatuses.reduce((sum, status) => sum + status.budget.amount, 0);
  const totalSpent = budgetStatuses.reduce((sum, status) => sum + status.spent, 0);
  const totalRemaining = totalBudget - totalSpent;
  const overallPercentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
  const isOverBudget = totalSpent > totalBudget;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Budget Tracker</h1>
            <p className="text-gray-600">Monitor your pantry spending and stay within budget</p>
          </div>
          <Link href="/budgets/create" className="btn-primary inline-flex items-center justify-center">
            <span className="mr-2">+</span> Create Budget
          </Link>
        </div>

        {/* Overall Budget Summary */}
        {budgetStatuses.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Total Budget</p>
                  <p className="text-3xl font-bold text-gray-900">${totalBudget.toFixed(2)}</p>
                </div>
                <div className="text-4xl">💰</div>
              </div>
            </div>
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Total Spent</p>
                  <p className="text-3xl font-bold text-blue-600">${totalSpent.toFixed(2)}</p>
                </div>
                <div className="text-4xl">💸</div>
              </div>
            </div>
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Remaining</p>
                  <p className={`text-3xl font-bold ${totalRemaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${totalRemaining.toFixed(2)}
                  </p>
                </div>
                <div className="text-4xl">{totalRemaining >= 0 ? '✅' : '⚠️'}</div>
              </div>
            </div>
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Usage</p>
                  <p className={`text-3xl font-bold ${isOverBudget ? 'text-red-600' : 'text-gray-900'}`}>
                    {overallPercentage.toFixed(1)}%
                  </p>
                  {isOverBudget && (
                    <p className="text-xs text-red-600 mt-1">Over Budget!</p>
                  )}
                </div>
                <div className="text-4xl">📊</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Category Spending Chart */}
      {Object.keys(categorySpending).length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Spending by Category</h2>
          <CategorySpendingChart categorySpending={categorySpending} />
        </div>
      )}

      {/* Budget Cards */}
      {budgetStatuses.length === 0 ? (
        <div className="card p-12 text-center max-w-md mx-auto">
          <div className="text-6xl mb-4">📊</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Active Budgets</h2>
          <p className="text-gray-600 mb-6">
            Create a budget to start tracking your pantry spending.
          </p>
          <Link href="/budgets/create" className="btn-primary inline-block">
            + Create Your First Budget
          </Link>
        </div>
      ) : (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Active Budgets</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {budgetStatuses.map((status) => (
              <BudgetCard key={status.budget.id} status={status} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

