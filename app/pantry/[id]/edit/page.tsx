'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { PantryItem } from '@/lib/pantry';

export default function EditItemPage() {
  const router = useRouter();
  const params = useParams();
  const id = parseInt(params.id as string);

  const [formData, setFormData] = useState({
    name: '',
    quantity: '',
    unit: '',
    price: '',
    category: '',
    expiryDate: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const response = await fetch(`/api/pantry/${id}`);
        if (response.ok) {
          const item: PantryItem = await response.json();
          setFormData({
            name: item.name,
            quantity: item.quantity.toString(),
            unit: item.unit,
            price: item.price !== null ? item.price.toString() : '',
            category: item.category || '',
            expiryDate: item.expiryDate || '',
          });
        } else {
          alert('Failed to load item');
          router.push('/pantry');
        }
      } catch (error) {
        console.error('Error fetching item:', error);
        alert('Error loading item');
        router.push('/pantry');
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchItem();
    }
  }, [id, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/pantry/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          quantity: parseFloat(formData.quantity),
          unit: formData.unit,
          price: formData.price ? parseFloat(formData.price) : null,
          category: formData.category && formData.category.trim() !== '' ? formData.category : null,
          expiryDate: formData.expiryDate || null,
        }),
      });

      if (response.ok) {
        router.push(`/pantry/${id}`);
        router.refresh();
      } else {
        alert('Failed to update item');
      }
    } catch (error) {
      console.error('Error updating item:', error);
      alert('Error updating item');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="card p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading item...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Link
        href={`/pantry/${id}`}
        className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6 font-medium transition-colors group"
      >
        <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span>
        Back to Item
      </Link>

      <div className="card p-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <span className="text-2xl">✏️</span>
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Edit Item</h1>
          </div>
          <p className="text-gray-600 ml-16">Update the details below to modify this pantry item</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="label-field">
              <span className="mr-2">📝</span>Item Name
            </label>
            <input
              type="text"
              id="name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input-field"
              placeholder="e.g., Milk, Bread, Eggs"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="quantity" className="label-field">
                <span className="mr-2">📊</span>Quantity
              </label>
              <input
                type="number"
                id="quantity"
                required
                step="0.01"
                value={formData.quantity}
                onChange={(e) =>
                  setFormData({ ...formData, quantity: e.target.value })
                }
                className="input-field"
                placeholder="0.00"
              />
            </div>

            <div>
              <label htmlFor="unit" className="label-field">
                <span className="mr-2">📏</span>Unit
              </label>
              <input
                type="text"
                id="unit"
                required
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="input-field"
                placeholder="cups, oz, lbs"
              />
            </div>
          </div>

        <div>
          <label htmlFor="price" className="label-field">
            <span className="mr-2">💰</span>Price <span className="text-gray-500 font-normal">(optional)</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-semibold">$</span>
            <input
              type="number"
              id="price"
              step="0.01"
              min="0"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className="input-field pl-8"
              placeholder="0.00"
            />
          </div>
        </div>

        <div>
          <label htmlFor="category" className="label-field">
            <span className="mr-2">🏷️</span>Category <span className="text-gray-500 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            id="category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className="input-field"
            placeholder="e.g., Dairy, Vegetables, Meat"
          />
        </div>

        <div>
          <label htmlFor="expiryDate" className="label-field">
            <span className="mr-2">📅</span>Expiry Date <span className="text-gray-500 font-normal">(optional)</span>
          </label>
            <input
              type="date"
              id="expiryDate"
              value={formData.expiryDate}
              onChange={(e) =>
                setFormData({ ...formData, expiryDate: e.target.value })
              }
              className="input-field"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t-2 border-gray-100">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isSubmitting ? (
                <>
                  <span className="mr-2">⏳</span>Updating...
                </>
              ) : (
                <>
                  <span className="mr-2">💾</span>Save Changes
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


