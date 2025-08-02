'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface LeaderboardEntry {
  managerName: string;
  managerEmpId: string;
  teamSize: number;
  averageMoodScore: number | null;
}

interface KartProps {
  entry: LeaderboardEntry;
  rank: number;
  position: number;
  kartColor: string;
}

const Kart = ({ entry, rank, position, kartColor }: KartProps) => {
  return (
    <div className="relative w-24 mr-6 inline-block">
      {/* Rank Number */}
      <div className="absolute top-[-2rem] left-1/2 transform -translate-x-1/2 text-2xl font-extrabold text-white drop-shadow-lg">
        {rank + 1}
      </div>
      {/* Track markers every 10 points */}
      <div className="absolute inset-0 flex flex-col justify-center">
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className="w-full border-t border-white/20"
            style={{ top: `${i * 10}%` }}
          />
        ))}
      </div>
      {/* Kart */}
      <div
        className="absolute left-0 rounded-xl shadow-2xl flex flex-col items-center justify-center transition-all duration-1000 ease-out transform hover:scale-110"
        style={{
          bottom: `${position}px`,
          backgroundColor: kartColor,
          width: '80px',
          height: '120px',
          zIndex: 100 - rank,
        }}
      >
        <span role="img" aria-label="kart" className="text-4xl transform rotate-90">
          🏎️
        </span>
        <div className="text-xs font-bold text-white mt-1 truncate px-1 text-center">
          {entry.managerName.split('@')[0]}
        </div>
        <div className="text-xs text-white/80">
          {entry.averageMoodScore?.toFixed(1) || '0'}
        </div>
      </div>
    </div>
  );
};

export default function LeaderboardPage() {
  const router = useRouter();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [daysLeft, setDaysLeft] = useState(30);

  useEffect(() => {
    // Update days left every day
    const today = new Date();
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    const diff = Math.ceil((endOfMonth.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    setDaysLeft(diff);
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('/api/auth/leaderboard');
      if (!response.ok) throw new Error('Failed to fetch leaderboard');
      const data = await response.json();
      setLeaderboard(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/signin');
    router.refresh();
  };

  if (isLoading)
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-xl text-gray-700">Loading Race Track...</p>
      </div>
    );

  if (error)
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-red-500 text-xl">Error: {error}</p>
      </div>
    );

  // Sort managers by score and calculate positions
  const sortedLeaderboard = [...leaderboard].sort(
    (a, b) => (b.averageMoodScore ?? 0) - (a.averageMoodScore ?? 0)
  );

  // Reduced displacement: 15px per point instead of 50px
  const POINTS_TO_PIXELS = 15;

  const vibrantColors = ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#9D4EDD'];
  const getKartColor = (rank: number) => vibrantColors[rank % vibrantColors.length];

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-900 via-blue-800 to-purple-900 p-6">
      <div className="max-w-7xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-extrabold text-white mb-2">Manager Mood Race</h1>
            <p className="text-white/80">Season ends in {daysLeft} days</p>
          </div>
          <div className="flex gap-4">
            <Link
              href="/dashboard"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Dashboard
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="bg-black/30 backdrop-blur-sm rounded-2xl p-8 overflow-y-auto">
          {/* Finish Line at the top */}
          <div className="text-center mb-4">
            <div className="inline-block bg-green-500 text-white px-4 py-2 rounded-lg font-bold">
              🏁 FINISH LINE 🏁
            </div>
          </div>
          
          <div className="relative flex justify-center items-end" style={{ minHeight: '400px' }}>
            {/* Race track background */}
            <div className="absolute inset-0 bg-white/5 rounded-lg" />
            
            {sortedLeaderboard.map((entry, index) => {
              const score = entry.averageMoodScore ?? 0;
              // Reduced displacement with minimum position
              const position = Math.max(score * POINTS_TO_PIXELS, 30); // Minimum 30px from bottom
              return (
                <Kart
                  key={entry.managerEmpId}
                  entry={entry}
                  rank={index}
                  position={position}
                  kartColor={getKartColor(index)}
                />
              );
            })}
          </div>
          
          {/* Start Line at the bottom */}
          <div className="text-center mt-4">
            <div className="inline-block bg-red-500 text-white px-4 py-2 rounded-lg font-bold">
              🚩 START LINE 🚩
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
