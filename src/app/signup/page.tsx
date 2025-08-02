'use client';

import { useState, FormEvent, useEffect } from 'react';
import Link from 'next/link';

interface SignUpRequestBody {
  empId: string;
  email: string;
  password: string;
  designation: string;
  managerId?: string;
}

interface Manager {
  empId: string;
  email: string;
}

export default function SignUpPage() {
  const [empId, setEmpId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [designation, setDesignation] = useState('');
  const [managerId, setManagerId] = useState('');
  const [managers, setManagers] = useState<Manager[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const requestBody: SignUpRequestBody = {
        empId,
        email,
        password,
        designation,
      };

      // Conditionally add managerId to the request body
      if (managerId.trim()) {
        requestBody.managerId = managerId.trim();
      }

      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Something went wrong');
      }

      setSuccess('Employee successfully registered!');
      // Clear form
      setEmpId('');
      setEmail('');
      setPassword('');
      setDesignation('');
      setManagerId('');
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    async function initializePage() {
      // 1. Check if the user is already logged in
      const sessionRes = await fetch('/api/auth/session');
      if (sessionRes.ok) {
        const session = await sessionRes.json();
        if (session) {
          // If a session exists, log the user out.
          await fetch('/api/auth/logout', { method: 'POST' });
        }
      }

      // 2. If no session, fetch managers for the dropdown
      try {
        const managersRes = await fetch('/api/employees');
        if (managersRes.ok) {
          const data: Manager[] = await managersRes.json();
          setManagers(data);
        }
      } catch (e) {
        console.error('Could not fetch managers', e);
      } finally {
        // 3. Allow the page to render
        setIsCheckingSession(false);
      }
    }

    initializePage();
  }, []);

  if (isCheckingSession) {
    return <div className="flex min-h-screen items-center justify-center bg-gray-100"><p>Loading...</p></div>;
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center text-gray-800">
          Employee Sign-Up
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="empId"
              className="block text-sm font-medium text-gray-700"
            >
              Employee ID
            </label>
            <input
              id="empId"
              name="empId"
              type="text"
              required
              value={empId}
              onChange={(e) => setEmpId(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="e.g., EMP12345"
            />
          </div>
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label
              htmlFor="designation"
              className="block text-sm font-medium text-gray-700"
            >
              Designation
            </label>
            <input
              id="designation"
              name="designation"
              type="text"
              required
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="e.g., Software Engineer"
            />
          </div>
          <div>
            <label
              htmlFor="managerId"
              className="block text-sm font-medium text-gray-700"
            >
              Manager (Optional)
            </label>
            <input
              type="text"
              id="managerId"
              name="managerId"
              value={managerId}
              onChange={(e) => setManagerId(e.target.value)}
              list="managers-list"
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Enter Manager ID"
            />
            <datalist id="managers-list">
              <option value="">-- No Manager --</option>
              {managers.map((manager) => (
                <option key={manager.empId} value={manager.empId}>
                  {manager.email} ({manager.empId})
                </option>
              ))}
            </datalist>
          </div>

          {error && (
            <div className="p-3 text-sm text-red-700 bg-red-100 rounded-md">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3 text-sm text-green-700 bg-green-100 rounded-md">
              {success}
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300"
            >
              {isLoading ? 'Signing up...' : 'Sign Up'}
            </button>
          </div>
          <div className="text-center text-sm">
            <Link
              href="/signin"
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              Already have an account? Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}