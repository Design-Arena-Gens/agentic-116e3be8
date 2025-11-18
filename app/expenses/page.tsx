'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { db, Expense, User } from '@/lib/db';
import { ArrowLeft, DollarSign, Plus, Calendar, Tag } from 'lucide-react';
import Link from 'next/link';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    category: 'Fuel',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });
  const router = useRouter();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const users = await db.users.toArray();
    if (users.length === 0) {
      router.push('/');
      return;
    }

    const currentUser = users[0];
    setUser(currentUser);

    const userExpenses = await db.expenses
      .where('userId')
      .equals(currentUser.id!)
      .reverse()
      .toArray();

    setExpenses(userExpenses);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    await db.expenses.add({
      userId: user.id!,
      category: formData.category,
      amount: parseFloat(formData.amount),
      description: formData.description,
      date: new Date(formData.date),
      synced: false
    });

    setFormData({
      category: 'Fuel',
      amount: '',
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
    setShowAddForm(false);
    loadData();
  }

  const categories = ['Fuel', 'Maintenance', 'Toll', 'Parking', 'Food', 'Other'];
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link href="/dashboard" className="p-2 hover:bg-gray-100 rounded-full">
                <ArrowLeft className="w-6 h-6 text-gray-600" />
              </Link>
              <h1 className="text-xl font-bold text-gray-800">Expenses</h1>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="btn btn-primary flex items-center space-x-2 px-4 py-2"
            >
              <Plus className="w-5 h-5" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 pb-24">
        {/* Total Card */}
        <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-xl p-6 mb-6 text-white">
          <p className="text-sm opacity-90 mb-1">Total Expenses</p>
          <p className="text-4xl font-bold">₹{totalExpenses.toFixed(2)}</p>
        </div>

        {/* Add Form */}
        {showAddForm && (
          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-5 mb-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="input-field"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Amount (₹)</label>
              <input
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input-field"
                placeholder="Brief description..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div className="flex space-x-3">
              <button type="submit" className="btn btn-primary flex-1">
                Save Expense
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="btn btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Expenses List */}
        {expenses.length === 0 ? (
          <div className="text-center py-16">
            <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No expenses yet</h3>
            <p className="text-gray-500">Start tracking your expenses</p>
          </div>
        ) : (
          <div className="space-y-3">
            {expenses.map((expense) => (
              <div key={expense.id} className="bg-white rounded-xl shadow-sm p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <Tag className="w-4 h-4 text-blue-500" />
                      <h3 className="font-bold text-gray-800">{expense.category}</h3>
                    </div>
                    <p className="text-sm text-gray-600 ml-6">{expense.description}</p>
                    <div className="flex items-center space-x-2 ml-6 mt-2">
                      <Calendar className="w-3 h-3 text-gray-400" />
                      <p className="text-xs text-gray-500">
                        {new Date(expense.date).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-red-600">₹{expense.amount.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
