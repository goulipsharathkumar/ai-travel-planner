'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import TripForm from '../../components/TripForm';

export default function DashboardPage() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadTrips();
  }, []);

  async function loadTrips() {
    setLoading(true);
    const res = await fetch('/api/trips');
    const data = await res.json();
    setTrips(data.trips || []);
    setLoading(false);
  }

  function handleCreated(trip) {
    setTrips((prev) => [trip, ...prev]);
    setShowForm(false);
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Your trips</h1>
        <button onClick={() => setShowForm((s) => !s)} className="btn-primary">
          {showForm ? 'Cancel' : '+ New trip'}
        </button>
      </div>

      {showForm && (
        <div className="mb-8">
          <TripForm onCreated={handleCreated} />
        </div>
      )}

      {loading ? (
        <p className="text-gray-500">Loading your trips...</p>
      ) : trips.length === 0 ? (
        <p className="text-gray-500">No trips yet. Create your first one above!</p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {trips.map((trip) => (
            <Link
              key={trip._id}
              href={`/trip/${trip._id}`}
              className="card hover:shadow-md transition block"
            >
              <h3 className="font-bold text-lg">{trip.destination}</h3>
              <p className="text-sm text-gray-600">
                {trip.numDays} days · {trip.budgetType} budget
              </p>
              <p className="text-sm text-teal font-medium mt-2">
                ${trip.budget?.total ?? 0} estimated
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
