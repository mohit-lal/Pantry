'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Budget } from '@/lib/budgets';

export default function EditBudgetPage() {
  const router = useRouter();
  const params = useParams();
  const id = parseInt(params.id as string);

  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    category: '',
    budgetType: 'monthly',
    startDate: '',
    endDate: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchBudget = async () => {
      try {
        const response = await fetch(`/api/budgets/${id}`);
        if (response.ok) {
          const status = await response.json();
          const budget: Budget = status.budget;
          setFormData({
            name: budget.name,
            amount: budget.amount.toString(),
            category: budget.category || '',
            budgetType: budget.budgetType,
            startDate: budget.startDate.split('T')[0],
            endDate: budget.endDate.split('T')[0],
          });
        } else {
          alert('Failed to load budget');
          router.push('/budgets');
        }
      } catch (error) {
        console.error('Error fetching budget:', error);
        alert('Error loading budget');
        router.push('/budgets');
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchBudget();
    }
  }, [id, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/budgets/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          amount: parseFloat(formData.amount),
          category: formData.category && formData.category.trim() !== '' ? formData.category : null,
          startDate: formData.startDate,
          endDate: formData.endDate,
          budgetType: formData.budgetType,
        }),
      });

      if (response.ok) {
        router.push('/budgets');
        router.refresh();
      } else {
        alert('Failed to update budget');
      }
    } catch (error) {
      console.error('Error updating budget:', error);
      alert('Error updating budget');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="card p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading budget...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Link
        href="/budgets"
        className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6 font-medium transition-colors group"
      >
        <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span>
        Back to Budgets
      </Link>

      <div className="card p-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
              <span className="text-2xl">✏️</span>
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Edit Budget</h1>
          </div>
          <p className="text-gray-600 ml-16">Update your budget details</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="label-field">
              <span className="mr-2">📝</span>Budget Name
            </label>
            <input
              type="text"
              id="name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input-field"
              placeholder="e.g., Monthly Grocery Budget"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="amount" className="label-field">
                <span className="mr-2">💵</span>Budget Amount
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-semibold">$</span>
                <input
                  type="number"
                  id="amount"
                  required
                  step="0.01"
                  min="0"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="input-field pl-8"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <label htmlFor="budgetType" className="label-field">
                <span className="mr-2">📅</span>Budget Type
              </label>
              <select
                id="budgetType"
                required
                value={formData.budgetType}
                onChange={(e) => setFormData({ ...formData, budgetType: e.target.value })}
                className="input-field"
              >
                <option value="monthly">Monthly</option>
                <option value="weekly">Weekly</option>
                <option value="yearly">Yearly</option>
                <option value="custom">Custom</option>
              </select>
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
              placeholder="e.g., Dairy, Vegetables, Meat (leave empty for all categories)"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="startDate" className="label-field">
                <span className="mr-2">📆</span>Start Date
              </label>
              <input
                type="date"
                id="startDate"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="endDate" className="label-field">
                <span className="mr-2">📆</span>End Date
              </label>
              <input
                type="date"
                id="endDate"
                required
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="input-field"
              />
            </div>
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

