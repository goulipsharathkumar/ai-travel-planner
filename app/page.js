import Link from 'next/link';

export default function Home() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-24 text-center">
      <h1 className="text-4xl sm:text-5xl font-bold text-ink mb-4">
        Plan your next trip with AI
      </h1>
      <p className="text-lg text-gray-600 mb-8">
        Tell us where you want to go, how long you have, and what you love doing.
        Our AI agent builds a complete day-by-day itinerary, estimates your budget,
        and even suggests hotels — all in seconds.
      </p>
      <div className="flex justify-center gap-4">
        <Link href="/signup" className="btn-primary">Get started — it's free</Link>
        <Link href="/login" className="btn-secondary">Log in</Link>
      </div>
    </div>
  );
}
