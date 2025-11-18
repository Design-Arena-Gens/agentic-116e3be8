'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { db, Trip, User } from '@/lib/db';
import { ArrowLeft, MapPin, Fuel, DollarSign, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadData();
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
        .toArray();

      setTrips(userTrips);
      setLoading(false);
    } catch (error) {
      console.error('Error loading trips:', error);
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading trips...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-3">
            <Link href="/dashboard" className="p-2 hover:bg-gray-100 rounded-full">
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </Link>
            <h1 className="text-xl font-bold text-gray-800">All Trips</h1>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 pb-24">
        {trips.length === 0 ? (
          <div className="text-center py-16">
            <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No trips yet</h3>
            <p className="text-gray-500 mb-6">Start tracking your trips by adding your first one</p>
            <Link href="/trips/new" className="btn btn-primary inline-block">
              Add First Trip
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {trips.map((trip) => (
              <div key={trip.id} className="bg-white rounded-xl shadow-sm p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <MapPin className="w-5 h-5 text-blue-500" />
                      <h3 className="font-bold text-gray-800">{trip.startLocation}</h3>
                    </div>
                    <div className="flex items-center space-x-2 ml-7">
                      <span className="text-gray-400">↓</span>
                      <p className="font-semibold text-gray-700">{trip.endLocation}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600">{trip.distance} km</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-3 border-t border-gray-100">
                  <div className="flex items-center space-x-2">
                    <Fuel className="w-4 h-4 text-orange-500" />
                    <div>
                      <p className="text-xs text-gray-500">Fuel</p>
                      <p className="font-semibold text-gray-800">{trip.fuel} L</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-4 h-4 text-green-500" />
                    <div>
                      <p className="text-xs text-gray-500">Cost</p>
                      <p className="font-semibold text-gray-800">₹{trip.cost}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-purple-500" />
                    <div>
                      <p className="text-xs text-gray-500">Date</p>
                      <p className="font-semibold text-gray-800 text-sm">
                        {new Date(trip.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                  </div>
                </div>

                {trip.notes && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-sm text-gray-600">{trip.notes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
        <div className="container mx-auto px-4 py-3">
          <Link href="/trips/new" className="btn btn-primary w-full flex items-center justify-center space-x-2">
            <MapPin className="w-5 h-5" />
            <span>Add New Trip</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
