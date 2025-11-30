'use client';

interface CategorySpendingChartProps {
  categorySpending: { [category: string]: number };
}

export default function CategorySpendingChart({ categorySpending }: CategorySpendingChartProps) {
  const total = Object.values(categorySpending).reduce((sum, amount) => sum + amount, 0);
  const sortedCategories = Object.entries(categorySpending)
    .sort(([, a], [, b]) => b - a);

  return (
    <div className="card p-6">
      <div className="space-y-4">
        {sortedCategories.map(([category, amount]) => {
          const percentage = (amount / total) * 100;
          return (
            <div key={category} className="space-y-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🏷️</span>
                  <span className="font-semibold text-gray-900">{category}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-gray-900">${amount.toFixed(2)}</span>
                  <span className="text-sm text-gray-500 ml-2">({percentage.toFixed(1)}%)</span>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold text-gray-900">Total Spent</span>
          <span className="text-2xl font-bold text-blue-600">${total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}

