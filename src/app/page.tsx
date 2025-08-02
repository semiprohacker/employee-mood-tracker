'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LandingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 px-4">
      <div className="max-w-4xl w-full text-center">
        <img
          src="https://picsum.photos/800/400?blur=2"
          alt="Employee Health"
          className="w-full h-auto rounded-lg shadow-md mb-8"
        />
        <h1 className="text-4xl font-bold text-gray-800 mb-4">
          Why Employee Health is Important
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          A healthy workforce drives productivity and success. Investing in employee health improves morale,
          reduces absenteeism, and fosters innovation. When employees are well, the entire organization thrives.
          Embrace healthy work practices and build a happier, more resilient team.
        </p>
        <div className="flex flex-col md:flex-row md:justify-center md:space-x-6 space-y-4 md:space-y-0">
          <button
            onClick={() => router.push('/home')}
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition"
          >
            Go to Home Page
          </button>
          <Link href="/leaderboard">
            <div className="min-w-[200px] border border-gray-200 bg-white shadow hover:shadow-lg rounded-xl p-6 cursor-pointer transition transform hover:scale-105">
              <h2 className="text-xl font-bold mb-2">Leaderboard</h2>
              <p className="text-gray-600">View live manager rankings</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}