'use client';

import { useState, FormEvent, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const [mood, setMood] = useState('Neutral');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isManager, setIsManager] = useState(false);

  // Example: fetch session to determine if user is manager
  useEffect(() => {
    async function fetchSession() {
      const res = await fetch('/api/auth/session');
      if (res.ok) {
        const data = await res.json();
        setIsManager(data?.designation === 'Manager');
        console.log('User is manager:', data?.designation === 'Manager');
      }
    }
    fetchSession();
  }, []);

  const handleMoodSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch('/api/auth/moods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to submit mood');
      }
      setSuccess('Your mood has been recorded. Thank you!');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/signin');
    router.refresh();
  };

  const emojis: { [key: string]: string } = {
    Happy: '😊',
    Neutral: '😐',
    Sad: '😔',
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="w-full max-w-lg mx-auto bg-white rounded-xl shadow-lg p-8 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <div className="flex items-center space-x-4">
            {isManager && (
              <Link
                href="/manager-view"
                className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Manager View
              </Link>
            )}
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              Logout
            </button>
          </div>
        </div>
        <div className="p-6 border-t border-gray-200">
          <h2 className="text-xl font-semibold text-center text-gray-700">
            How are you feeling today?
          </h2>
          <form onSubmit={handleMoodSubmit} className="mt-6 space-y-6">
            <div className="flex justify-around items-center">
              {Object.keys(emojis).map(moodKey => (
                <label
                  key={moodKey}
                  className="flex flex-col items-center space-y-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="mood"
                    value={moodKey}
                    checked={mood === moodKey}
                    onChange={() => setMood(moodKey)}
                    className="sr-only"
                  />
                  <span
                    className={`text-5xl p-2 rounded-full transition-transform duration-200 ${
                      mood === moodKey
                        ? 'transform scale-125 bg-blue-100'
                        : ''
                    }`}
                  >
                    {emojis[moodKey as keyof typeof emojis]}
                  </span>
                  <span
                    className={`text-sm font-medium ${
                      mood === moodKey ? 'text-blue-600' : 'text-gray-500'
                    }`}
                  >
                    {moodKey}
                  </span>
                </label>
              ))}
            </div>
            {error && (
              <p className="text-sm text-red-600 text-center">{error}</p>
            )}
            {success && (
              <p className="text-sm text-green-600 text-center">{success}</p>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400"
            >
              {isLoading ? 'Submitting...' : 'Submit Mood'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}