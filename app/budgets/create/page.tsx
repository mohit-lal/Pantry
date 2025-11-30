'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CreateBudgetPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    category: '',
    budgetType: 'monthly',
    startDate: '',
    endDate: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize dates on mount
  useEffect(() => {
    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth(), 1);
    const endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    setFormData(prev => ({
      ...prev,
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    }));
  }, []);

  // Calculate dates based on budget type
  const handleBudgetTypeChange = (type: string) => {
    const today = new Date();
    let startDate = new Date();
    let endDate = new Date();

    if (type === 'monthly') {
      startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    } else if (type === 'weekly') {
      const dayOfWeek = today.getDay();
      startDate = new Date(today);
      startDate.setDate(today.getDate() - dayOfWeek);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
    } else if (type === 'yearly') {
      startDate = new Date(today.getFullYear(), 0, 1);
      endDate = new Date(today.getFullYear(), 11, 31);
    }

    setFormData({
      ...formData,
      budgetType: type,
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/budgets', {
        method: 'POST',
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
        const continueCreating = confirm(
          `✅ Successfully created budget "${formData.name}"!\n\n` +
          `Would you like to create another budget?\n\n` +
          `Click OK to create another, or Cancel to view budgets.`
        );

        if (continueCreating) {
          setFormData({
            name: '',
            amount: '',
            category: '',
            budgetType: 'monthly',
            startDate: '',
            endDate: '',
          });
          handleBudgetTypeChange('monthly');
        } else {
          router.push('/budgets');
          router.refresh();
        }
      } else {
        const errorData = await response.json();
        alert(`Failed to create budget: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error creating budget:', error);
      alert('Error creating budget');
    } finally {
      setIsSubmitting(false);
    }
  };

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
              <span className="text-2xl">💰</span>
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Create Budget</h1>
          </div>
          <p className="text-gray-600 ml-16">Set up a budget to track your pantry spending</p>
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
                onChange={(e) => handleBudgetTypeChange(e.target.value)}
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
            <p className="text-xs text-gray-500 mt-1">
              If specified, budget will only track spending for this category
            </p>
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
                  <span className="mr-2">⏳</span>Creating...
                </>
              ) : (
                <>
                  <span className="mr-2">✅</span>Create Budget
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

