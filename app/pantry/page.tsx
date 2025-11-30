import { getPantryItems, getPantryItemsByCategory, getPantryItemsThisMonth, getPantryStats } from '@/lib/pantry';
import Link from 'next/link';
import PantryItemCard from './components/PantryItemCard';
import PantryViewSelector from './components/PantryViewSelector';

type ViewType = 'all' | 'category' | 'date' | 'thisMonth' | 'remaining' | 'money';

interface PantryPageProps {
  searchParams: {
    view?: ViewType;
  };
}

export default async function PantryPage({ searchParams }: PantryPageProps) {
  const view = searchParams.view || 'all';
  const allItems = await getPantryItems();
  const stats = await getPantryStats();
  const itemsByCategory = await getPantryItemsByCategory();
  const itemsThisMonth = await getPantryItemsThisMonth();

  // Get items based on view
  let displayItems = allItems;
  let viewTitle = 'All Items';
  
  switch (view) {
    case 'category':
      viewTitle = 'By Category';
      break;
    case 'date':
      viewTitle = 'By Date Added';
      displayItems = [...allItems].sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      break;
    case 'thisMonth':
      viewTitle = 'Items Bought This Month';
      displayItems = itemsThisMonth;
      break;
    case 'remaining':
      viewTitle = 'Items Remaining';
      displayItems = allItems.filter(item => item.quantity > 0);
      break;
    case 'money':
      viewTitle = 'Money Spent';
      displayItems = [...allItems].filter(item => item.price !== null).sort((a, b) => 
        (b.price || 0) - (a.price || 0)
      );
      break;
    default:
      viewTitle = 'All Items';
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">My Pantry</h1>
            <p className="text-gray-600">
              {allItems.length} {allItems.length === 1 ? 'item' : 'items'} in your pantry
            </p>
          </div>
          <Link href="/pantry/add-item" className="btn-primary inline-flex items-center justify-center">
            <span className="mr-2">+</span> Add New Item
          </Link>
        </div>

        {/* View Selector */}
        <PantryViewSelector currentView={view} />

        {/* Stats Cards */}
        {allItems.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 mt-6">
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Total Items</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.itemsRemaining}</p>
                </div>
                <div className="text-4xl">📦</div>
              </div>
            </div>
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Total Value</p>
                  <p className="text-3xl font-bold text-green-600">
                    ${stats.totalValue.toFixed(2)}
                  </p>
                </div>
                <div className="text-4xl">💰</div>
              </div>
            </div>
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">This Month</p>
                  <p className="text-3xl font-bold text-blue-600">
                    ${stats.moneySpentThisMonth.toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{stats.itemsThisMonth} items</p>
                </div>
                <div className="text-4xl">📅</div>
              </div>
            </div>
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Expiring Soon</p>
                  <p className="text-3xl font-bold text-orange-600">
                    {allItems.filter(item => {
                      if (!item.expiryDate) return false;
                      const expiry = new Date(item.expiryDate);
                      const today = new Date();
                      const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                      return daysUntilExpiry <= 7 && daysUntilExpiry >= 0;
                    }).length}
                  </p>
                </div>
                <div className="text-4xl">⚠️</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Items Display */}
      {allItems.length === 0 ? (
        <div className="card p-12 text-center max-w-md mx-auto">
          <div className="text-6xl mb-4">📭</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your pantry is empty</h2>
          <p className="text-gray-600 mb-6">
            Start tracking your pantry items by adding your first item.
          </p>
          <Link href="/pantry/add-item" className="btn-primary inline-block">
            + Add Your First Item
          </Link>
        </div>
      ) : view === 'category' ? (
        // Category View
        <div className="space-y-8">
          {Object.entries(itemsByCategory).map(([category, items]) => (
            <div key={category}>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span className="text-3xl">🏷️</span>
                {category} <span className="text-lg font-normal text-gray-500">({items.length})</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {items.map((item) => (
                  <PantryItemCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        // Other Views
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{viewTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayItems.map((item) => (
              <PantryItemCard key={item.id} item={item} />
            ))}
          </div>
          {displayItems.length === 0 && (
            <div className="card p-8 text-center">
              <p className="text-gray-600">No items found for this view.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
