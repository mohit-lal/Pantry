'use client';

import Link from 'next/link';
import { PantryItem } from '@/lib/pantry';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface PantryItemCardProps {
  item: PantryItem;
}

export default function PantryItemCard({ item }: PantryItemCardProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!confirm(`Are you sure you want to delete "${item.name}"?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/pantry/${item.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        router.refresh();
      } else {
        alert('Failed to delete item');
      }
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('Error deleting item');
    } finally {
      setIsDeleting(false);
    }
  };

  const getExpiryStatus = () => {
    if (!item.expiryDate) return null;
    const expiry = new Date(item.expiryDate);
    const today = new Date();
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiry < 0) {
      return { text: 'Expired', color: 'bg-red-100 text-red-800', icon: '❌' };
    } else if (daysUntilExpiry <= 3) {
      return { text: 'Expires Soon', color: 'bg-orange-100 text-orange-800', icon: '⚠️' };
    } else if (daysUntilExpiry <= 7) {
      return { text: 'Expires This Week', color: 'bg-yellow-100 text-yellow-800', icon: '⏰' };
    }
    return null;
  };

  const expiryStatus = getExpiryStatus();

  return (
    <div className="card p-5 group hover:scale-105 transition-all duration-300">
      <Link href={`/pantry/${item.id}`}>
        <div className="cursor-pointer mb-4">
          <div className="flex justify-between items-start mb-3">
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors line-clamp-2">
                {item.name}
              </h2>
              {item.price !== null && (
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-green-600">
                    ${item.price.toFixed(2)}
                  </span>
                </div>
              )}
            </div>
          </div>
          
          <div className="space-y-2 mb-3">
            {item.category && (
              <div className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold mb-2">
                <span>🏷️</span>
                <span>{item.category}</span>
              </div>
            )}
            <div className="flex items-center text-gray-600">
              <span className="mr-2">📊</span>
              <span className="font-medium">{item.quantity}</span>
              <span className="ml-1 text-gray-500">{item.unit}</span>
            </div>
            
            {item.expiryDate && (
              <div className="flex items-center text-gray-600">
                <span className="mr-2">📅</span>
                <span>
                  {new Date(item.expiryDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
            )}
          </div>

          {expiryStatus && (
            <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${expiryStatus.color} mb-2`}>
              <span>{expiryStatus.icon}</span>
              <span>{expiryStatus.text}</span>
            </div>
          )}
        </div>
      </Link>
      
      <div className="flex gap-2 pt-4 border-t border-gray-100">
        <Link
          href={`/pantry/${item.id}/edit`}
          className="flex-1 text-center bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold px-3 py-2 rounded-lg text-sm transition-all duration-200 hover:scale-105"
          onClick={(e) => e.stopPropagation()}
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


