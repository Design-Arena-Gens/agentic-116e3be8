'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { db, User } from '@/lib/db';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

export default function NewTripPage() {
  const [user, setUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    startLocation: '',
    endLocation: '',
    distance: '',
    fuel: '',
    cost: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    const users = await db.users.toArray();
    if (users.length === 0) {
      router.push('/');
      return;
    }
    setUser(users[0]);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    try {
      await db.trips.add({
        userId: user.id!,
        startLocation: formData.startLocation,
        endLocation: formData.endLocation,
        distance: parseFloat(formData.distance) || 0,
        fuel: parseFloat(formData.fuel) || 0,
        cost: parseFloat(formData.cost) || 0,
        date: new Date(formData.date),
        notes: formData.notes,
        synced: false
      });

      router.push('/trips');
    } catch (error) {
      console.error('Error saving trip:', error);
      alert('Failed to save trip. Please try again.');
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-3">
            <Link href="/dashboard" className="p-2 hover:bg-gray-100 rounded-full">
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </Link>
            <h1 className="text-xl font-bold text-gray-800">Add New Trip</h1>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-5">
          <div>
            <label htmlFor="startLocation" className="block text-sm font-semibold text-gray-700 mb-2">
              Start Location *
            </label>
            <input
              id="startLocation"
              name="startLocation"
              type="text"
              value={formData.startLocation}
              onChange={handleChange}
              placeholder="e.g., Mumbai"
              className="input-field"
              required
            />
          </div>

          <div>
            <label htmlFor="endLocation" className="block text-sm font-semibold text-gray-700 mb-2">
              End Location *
            </label>
            <input
              id="endLocation"
              name="endLocation"
              type="text"
              value={formData.endLocation}
              onChange={handleChange}
              placeholder="e.g., Pune"
              className="input-field"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="distance" className="block text-sm font-semibold text-gray-700 mb-2">
                Distance (km) *
              </label>
              <input
                id="distance"
                name="distance"
                type="number"
                step="0.1"
                value={formData.distance}
                onChange={handleChange}
                placeholder="150"
                className="input-field"
                required
              />
            </div>

            <div>
              <label htmlFor="fuel" className="block text-sm font-semibold text-gray-700 mb-2">
                Fuel Used (L) *
              </label>
              <input
                id="fuel"
                name="fuel"
                type="number"
                step="0.1"
                value={formData.fuel}
                onChange={handleChange}
                placeholder="12.5"
                className="input-field"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="cost" className="block text-sm font-semibold text-gray-700 mb-2">
                Cost (₹) *
              </label>
              <input
                id="cost"
                name="cost"
                type="number"
                step="0.01"
                value={formData.cost}
                onChange={handleChange}
                placeholder="1500"
                className="input-field"
                required
              />
            </div>

            <div>
              <label htmlFor="date" className="block text-sm font-semibold text-gray-700 mb-2">
                Date *
              </label>
              <input
                id="date"
                name="date"
                type="date"
                value={formData.date}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="notes" className="block text-sm font-semibold text-gray-700 mb-2">
              Notes (Optional)
            </label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Any additional details..."
              rows={3}
              className="input-field resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary w-full flex items-center justify-center space-x-2 text-lg"
          >
            <Save className="w-5 h-5" />
            <span>{saving ? 'Saving...' : 'Save Trip'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
