'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface TeamMoodData {
  averageMoodScore: number | null;
  teamSize: number;
  members: {
    name: string;
    moodScore: number;
  }[];
}

export default function ManagerViewPage() {
  const router = useRouter();
  const [teamMood, setTeamMood] = useState<TeamMoodData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showTooltip, setShowTooltip] = useState(false);

  // Fetch team mood data for this manager
  useEffect(() => {
    const fetchTeamMood = async () => {
      try {
        const response = await fetch('/api/auth/teamview');
        if (!response.ok) {
          if (response.status === 403) {
            router.push('/dashboard');
            return;
          }
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to fetch team mood data.');
        }
        const data: TeamMoodData = await response.json();
        setTeamMood(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTeamMood();
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/signin');
    router.refresh();
  };

  // Helper function returning emoji and suggestions based on team mood
  const getFeedback = () => {
    if (!teamMood || teamMood.averageMoodScore === null) {
      return { emoji: '🤔', message: 'No team data available yet.' };
    }

    const score = teamMood.averageMoodScore;
    if (score >= 7) {
      return {
        emoji: '😊',
        message: 'Great job! Your team is happy. Keep up the positive energy!',
      };
    } else if (score >= 5) {
      return {
        emoji: '😐',
        message: 'Your team is neutral. Consider engaging with your team to boost morale.',
      };
    } else {
      return {
        emoji: '😔',
        message: 'Alert: Your team’s mood is low. It might be a good time for team-building activities and check-ins.',
      };
    }
  };

  const { emoji, message } = getFeedback();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-xl text-gray-700">Loading Manager View...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-red-500 text-xl">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Manager View</h1>
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <button className="mt-4 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                Go to Dashboard
              </button>
            </Link>
            <button
              onClick={handleLogout}
              className="mt-4 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto mt-8 p-6 bg-white rounded-lg shadow-md">
        <div className="flex flex-col items-center space-y-4">
          <span className="text-6xl" role="img" aria-label="mood">
            {emoji}
          </span>
          <p className="text-xl text-gray-700 text-center">{message}</p>
          {teamMood && (
            <div className="relative">
              <p
                className="text-sm text-gray-500 cursor-help"
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
              >
                Based on {teamMood.teamSize} team members. (Avg Mood Score: {teamMood.averageMoodScore?.toFixed(2) || 'N/A'})
              </p>
              {showTooltip && teamMood.members && (
                <div className="absolute left-1/2 transform -translate-x-1/2 mt-2 p-4 bg-gray-800 text-white rounded-lg shadow-lg z-50 min-w-[200px]">
                  <div className="text-sm font-medium mb-2">Individual Scores:</div>
                  <div className="space-y-1">
                    {teamMood.members.map((member, index) => (
                      <div key={index} className="flex justify-between">
                        <span>{member.name}</span>
                        <span>{member.moodScore.toFixed(1)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-8 border-transparent border-b-gray-800" />
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

