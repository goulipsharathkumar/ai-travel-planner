'use client';

import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';

export default function Navbar() {
  const { data: session, status } = useSession();

  return (
    <nav className="bg-ink text-white px-6 py-4 flex justify-between items-center">
      <Link href="/" className="font-bold text-lg">✈️ AI Travel Planner</Link>
      <div className="flex items-center gap-4">
        {status === 'authenticated' ? (
          <>
            <Link href="/dashboard" className="hover:text-coral transition">Dashboard</Link>
            <span className="text-sm text-gray-300 hidden sm:inline">Hi, {session.user.name}</span>
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="bg-coral px-3 py-1.5 rounded-lg text-sm hover:opacity-90 transition"
            >
              Log out
            </button>
          </>
        ) : status === 'loading' ? null : (
          <>
            <Link href="/login" className="hover:text-coral transition">Log in</Link>
            <Link href="/signup" className="bg-coral px-3 py-1.5 rounded-lg text-sm hover:opacity-90 transition">
              Sign up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
