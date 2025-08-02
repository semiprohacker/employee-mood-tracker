import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gray-50">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">Employee Sign-In System</h1>
        <p className="text-lg text-gray-600 mb-8">
          Welcome! Please sign up to get started.
        </p>
        <Link
          href="/signup"
          className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 transition-colors"
        >
          Go to Sign-up Page
        </Link>
      </div>
    </main>
  );
}
