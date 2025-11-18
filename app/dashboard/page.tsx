'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { db, User, Trip, Expense } from '@/lib/db';
import { syncData } from '@/lib/sync';
import {
  Truck,
  Plus,
  MapPin,
  DollarSign,
  MessageSquare,
  Settings,
  TrendingUp,
  Fuel,
  Clock
} from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [stats, setStats] = useState({
    totalTrips: 0,
    totalDistance: 0,
    totalExpenses: 0,
    totalFuel: 0
  });
  const [isOnline, setIsOnline] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadData();

    // Online/offline listeners
    const handleOnline = () => {
      setIsOnline(true);
      syncData();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  async function loadData() {
    try {
      const users = await db.users.toArray();
      if (users.length === 0) {
        router.push('/');
        return;
      }

      const currentUser = users[0];
      setUser(currentUser);

      const userTrips = await db.trips
        .where('userId')
        .equals(currentUser.id!)
        .reverse()
        .limit(5)
        .toArray();
      setTrips(userTrips);

      const userExpenses = await db.expenses
        .where('userId')
        .equals(currentUser.id!)
        .reverse()
        .limit(5)
        .toArray();
      setExpenses(userExpenses);

      // Calculate stats
      const allTrips = await db.trips.where('userId').equals(currentUser.id!).toArray();
      const allExpenses = await db.expenses.where('userId').equals(currentUser.id!).toArray();

      setStats({
        totalTrips: allTrips.length,
        totalDistance: allTrips.reduce((sum, t) => sum + t.distance, 0),
        totalExpenses: allExpenses.reduce((sum, e) => sum + e.amount, 0),
        totalFuel: allTrips.reduce((sum, t) => sum + t.fuel, 0)
      });
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Truck className="w-16 h-16 text-blue-600 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Truck className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-800">Driver Helper</h1>
                <p className="text-sm text-gray-500">Welcome, {user.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${isOnline ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {isOnline ? '● Online' : '● Offline'}
              </span>
              <Link href="/settings" className="p-2 hover:bg-gray-100 rounded-full">
                <Settings className="w-6 h-6 text-gray-600" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-500 text-sm">Total Trips</span>
              <MapPin className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{stats.totalTrips}</p>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-500 text-sm">Distance</span>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{stats.totalDistance.toFixed(0)} km</p>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-500 text-sm">Fuel</span>
              <Fuel className="w-5 h-5 text-orange-500" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{stats.totalFuel.toFixed(0)} L</p>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-500 text-sm">Expenses</span>
              <DollarSign className="w-5 h-5 text-red-500" />
            </div>
            <p className="text-2xl font-bold text-gray-800">₹{stats.totalExpenses.toFixed(0)}</p>
          </div>
        </div>

        {/* Recent Trips */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800">Recent Trips</h2>
            <Link href="/trips" className="text-blue-600 text-sm font-semibold hover:underline">
              View All
            </Link>
          </div>
          {trips.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No trips recorded yet</p>
          ) : (
            <div className="space-y-3">
              {trips.map((trip) => (
                <div key={trip.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <MapPin className="w-5 h-5 text-blue-500" />
                    <div>
                      <p className="font-semibold text-gray-800">{trip.startLocation} → {trip.endLocation}</p>
                      <p className="text-sm text-gray-500">{new Date(trip.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-800">{trip.distance} km</p>
                    <p className="text-sm text-gray-500">₹{trip.cost}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Expenses */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-24">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800">Recent Expenses</h2>
            <Link href="/expenses" className="text-blue-600 text-sm font-semibold hover:underline">
              View All
            </Link>
          </div>
          {expenses.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No expenses recorded yet</p>
          ) : (
            <div className="space-y-3">
              {expenses.map((expense) => (
                <div key={expense.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <DollarSign className="w-5 h-5 text-red-500" />
                    <div>
                      <p className="font-semibold text-gray-800">{expense.category}</p>
                      <p className="text-sm text-gray-500">{expense.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-800">₹{expense.amount}</p>
                    <p className="text-sm text-gray-500">{new Date(expense.date).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-around py-3">
            <Link href="/dashboard" className="flex flex-col items-center text-blue-600">
              <Truck className="w-6 h-6" />
              <span className="text-xs mt-1 font-semibold">Home</span>
            </Link>
            <Link href="/trips/new" className="flex flex-col items-center text-gray-600 hover:text-blue-600">
              <div className="bg-blue-600 p-3 rounded-full -mt-8 shadow-lg">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <span className="text-xs mt-1">Add Trip</span>
            </Link>
            <Link href="/chat" className="flex flex-col items-center text-gray-600 hover:text-blue-600">
              <MessageSquare className="w-6 h-6" />
              <span className="text-xs mt-1">AI Chat</span>
            </Link>
          </div>
        </div>
      </nav>
    </div>
  );
}
