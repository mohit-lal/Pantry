import { getPantryItemById } from '@/lib/pantry';
import Link from 'next/link';
import { notFound } from 'next/navigation';

interface PantryItemDetailPageProps {
  params: {
    id: string;
  };
}

export default async function PantryItemDetailPage({
  params,
}: PantryItemDetailPageProps) {
  const id = parseInt(params.id);
  if (isNaN(id)) {
    notFound();
  }

  const item = await getPantryItemById(id);

  if (!item) {
    notFound();
  }

  const getExpiryStatus = () => {
    if (!item.expiryDate) return null;
    const expiry = new Date(item.expiryDate);
    const today = new Date();
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiry < 0) {
      return { text: 'Expired', color: 'bg-red-100 text-red-800 border-red-200', icon: '❌' };
    } else if (daysUntilExpiry <= 3) {
      return { text: 'Expires Soon', color: 'bg-orange-100 text-orange-800 border-orange-200', icon: '⚠️' };
    } else if (daysUntilExpiry <= 7) {
      return { text: 'Expires This Week', color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: '⏰' };
    }
    return { text: 'Fresh', color: 'bg-green-100 text-green-800 border-green-200', icon: '✅' };
  };

  const expiryStatus = getExpiryStatus();

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Link
        href="/pantry"
        className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6 font-medium transition-colors group"
      >
        <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span>
        Back to Pantry
      </Link>

      <div className="card p-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 mb-8 pb-6 border-b-2 border-gray-100">
          <div className="flex-1">
            <h1 className="text-4xl font-bold text-gray-900 mb-3">{item.name}</h1>
            {expiryStatus && (
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 ${expiryStatus.color} font-semibold`}>
                <span className="text-lg">{expiryStatus.icon}</span>
                <span>{expiryStatus.text}</span>
              </div>
            )}
          </div>
          {item.price !== null && (
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border-2 border-green-200">
              <p className="text-sm font-semibold text-green-700 mb-1 uppercase tracking-wide">Price</p>
              <p className="text-4xl font-bold text-green-700">
                ${item.price.toFixed(2)}
              </p>
            </div>
          )}
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">📊</span>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Quantity</h3>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {item.quantity} <span className="text-lg text-gray-600 font-normal">{item.unit}</span>
            </p>
          </div>

          {item.category && (
            <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">🏷️</span>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Category</h3>
              </div>
              <p className="text-2xl font-bold text-gray-900">{item.category}</p>
            </div>
          )}

          {item.expiryDate && (
            <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">📅</span>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Expiry Date</h3>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {new Date(item.expiryDate).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
          )}

          <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">➕</span>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Created</h3>
            </div>
            <p className="text-lg font-semibold text-gray-900">
              {new Date(item.createdAt).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {new Date(item.createdAt).toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
              })}
            </p>
          </div>

          <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">🔄</span>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Last Updated</h3>
            </div>
            <p className="text-lg font-semibold text-gray-900">
              {new Date(item.updatedAt).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {new Date(item.updatedAt).toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
              })}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t-2 border-gray-100">
          <Link
            href={`/pantry/${item.id}/edit`}
            className="btn-primary flex-1 text-center"
          >
            ✏️ Edit Item
          </Link>
          <Link
            href="/pantry"
            className="btn-secondary flex-1 text-center"
          >
            ← Back to List
          </Link>
        </div>
      </div>
    </div>
  );
}


