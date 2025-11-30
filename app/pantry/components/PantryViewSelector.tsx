'use client';

import { useRouter, useSearchParams } from 'next/navigation';

type ViewType = 'all' | 'category' | 'date' | 'thisMonth' | 'remaining' | 'money';

const views: { key: ViewType; label: string; icon: string }[] = [
  { key: 'all', label: 'All Items', icon: '📦' },
  { key: 'category', label: 'By Category', icon: '🏷️' },
  { key: 'date', label: 'Date Added', icon: '📅' },
  { key: 'thisMonth', label: 'This Month', icon: '🛒' },
  { key: 'remaining', label: 'Remaining', icon: '📊' },
  { key: 'money', label: 'Money Spent', icon: '💰' },
];

export default function PantryViewSelector({ currentView }: { currentView: ViewType }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleViewChange = (view: ViewType) => {
    const params = new URLSearchParams(searchParams.toString());
    if (view === 'all') {
      params.delete('view');
    } else {
      params.set('view', view);
    }
    router.push(`/pantry?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {views.map((view) => (
        <button
          key={view.key}
          onClick={() => handleViewChange(view.key)}
          className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
            currentView === view.key
              ? 'bg-blue-600 text-white shadow-md scale-105'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200 hover:scale-105'
          }`}
        >
          <span className="mr-2">{view.icon}</span>
          {view.label}
        </button>
      ))}
    </div>
  );
}

