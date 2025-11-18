'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/db';
import { Truck } from 'lucide-react';

export default function SplashScreen() {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkExistingUser();
  }, []);

  async function checkExistingUser() {
    try {
      const users = await db.users.toArray();
      if (users.length > 0) {
        router.push('/dashboard');
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error('Error checking user:', error);
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      await db.users.add({
        name: name.trim(),
        createdAt: new Date(),
        synced: false
      });

      router.push('/dashboard');
    } catch (error) {
      console.error('Error saving user:', error);
      alert('Failed to save user. Please try again.');
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
        <div className="text-center">
          <Truck className="w-24 h-24 text-white mx-auto mb-4 animate-bounce" />
          <h1 className="text-4xl font-bold text-white">Driver Helper</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <Truck className="w-20 h-20 text-blue-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Driver Helper</h1>
          <p className="text-gray-600">Your smart driving companion</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Enter Your Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="input-field"
              required
              autoFocus
            />
          </div>

          <button type="submit" className="btn btn-primary w-full text-lg">
            Get Started
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>✅ Works offline</p>
          <p>🤖 AI-powered assistance</p>
          <p>☁️ Auto cloud sync</p>
        </div>
      </div>
    </div>
  );
}
