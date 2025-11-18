'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { db, User } from '@/lib/db';
import { syncData } from '@/lib/sync';
import { ArrowLeft, User as UserIcon, Database, Cloud, Trash2, Download } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [stats, setStats] = useState({
    trips: 0,
    expenses: 0,
    chats: 0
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

    const trips = await db.trips.where('userId').equals(currentUser.id!).count();
    const expenses = await db.expenses.where('userId').equals(currentUser.id!).count();
    const chats = await db.chatMessages.where('userId').equals(currentUser.id!).count();

    setStats({ trips, expenses, chats });
  }

  async function handleSync() {
    setSyncing(true);
    try {
      await syncData();
      alert('Data synced successfully!');
    } catch (error) {
      console.error('Sync error:', error);
      alert('Sync failed. Please try again.');
    } finally {
      setSyncing(false);
    }
  }

  async function handleExport() {
    if (!user) return;

    const trips = await db.trips.where('userId').equals(user.id!).toArray();
    const expenses = await db.expenses.where('userId').equals(user.id!).toArray();

    const data = {
      user,
      trips,
      expenses,
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `driver-helper-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleClearData() {
    if (!confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      return;
    }

    try {
      await db.trips.clear();
      await db.expenses.clear();
      await db.chatMessages.clear();
      await db.users.clear();
      localStorage.clear();
      router.push('/');
    } catch (error) {
      console.error('Error clearing data:', error);
      alert('Failed to clear data. Please try again.');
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
            <h1 className="text-xl font-bold text-gray-800">Settings</h1>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* User Info */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center space-x-4 mb-4">
            <div className="bg-blue-100 p-4 rounded-full">
              <UserIcon className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">{user?.name}</h2>
              <p className="text-sm text-gray-500">Driver Helper User</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{stats.trips}</p>
              <p className="text-xs text-gray-500">Trips</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">{stats.expenses}</p>
              <p className="text-xs text-gray-500">Expenses</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{stats.chats}</p>
              <p className="text-xs text-gray-500">Chats</p>
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Data Management</h3>

          <button
            onClick={handleSync}
            disabled={syncing}
            className="w-full flex items-center justify-between p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
          >
            <div className="flex items-center space-x-3">
              <Cloud className="w-6 h-6 text-blue-600" />
              <div className="text-left">
                <p className="font-semibold text-gray-800">Sync Data</p>
                <p className="text-sm text-gray-500">Backup to cloud</p>
              </div>
            </div>
            {syncing && <span className="text-blue-600">Syncing...</span>}
          </button>

          <button
            onClick={handleExport}
            className="w-full flex items-center justify-between p-4 bg-green-50 hover:bg-green-100 rounded-lg transition"
          >
            <div className="flex items-center space-x-3">
              <Download className="w-6 h-6 text-green-600" />
              <div className="text-left">
                <p className="font-semibold text-gray-800">Export Data</p>
                <p className="text-sm text-gray-500">Download JSON backup</p>
              </div>
            </div>
          </button>

          <button
            onClick={handleClearData}
            className="w-full flex items-center justify-between p-4 bg-red-50 hover:bg-red-100 rounded-lg transition"
          >
            <div className="flex items-center space-x-3">
              <Trash2 className="w-6 h-6 text-red-600" />
              <div className="text-left">
                <p className="font-semibold text-gray-800">Clear All Data</p>
                <p className="text-sm text-gray-500">Delete everything</p>
              </div>
            </div>
          </button>
        </div>

        {/* Database Info */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Storage Info</h3>
          <div className="flex items-center space-x-3">
            <Database className="w-6 h-6 text-gray-600" />
            <div>
              <p className="font-semibold text-gray-800">Local SQLite Database</p>
              <p className="text-sm text-gray-500">All data stored offline on your device</p>
            </div>
          </div>
        </div>

        {/* App Info */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">About</h3>
          <p className="text-gray-600 mb-2"><strong>App:</strong> Driver Helper</p>
          <p className="text-gray-600 mb-2"><strong>Version:</strong> 1.0.0</p>
          <p className="text-gray-600"><strong>Features:</strong> Offline-first, AI-powered, Cloud sync</p>
        </div>
      </div>
    </div>
  );
}
