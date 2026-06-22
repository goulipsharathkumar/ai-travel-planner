'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function TripDetailPage() {
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newActivity, setNewActivity] = useState({}); // { [dayNumber]: text }
  const [regenInstructions, setRegenInstructions] = useState({}); // { [dayNumber]: text }
  const [busyDay, setBusyDay] = useState(null); // which day is currently regenerating
  const [hotelsLoading, setHotelsLoading] = useState(false);
  const [packingLoading, setPackingLoading] = useState(false);

  useEffect(() => {
    loadTrip();
  }, [id]);

  async function loadTrip() {
    setLoading(true);
    const res = await fetch(`/api/trips/${id}`);
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Failed to load trip');
    } else {
      setTrip(data.trip);
    }
    setLoading(false);
  }

  async function addActivity(day) {
    const activity = newActivity[day]?.trim();
    if (!activity) return;

    const res = await fetch(`/api/trips/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'add', day, activity }),
    });
    const data = await res.json();
    if (res.ok) {
      setTrip(data.trip);
      setNewActivity((prev) => ({ ...prev, [day]: '' }));
    }
  }

  async function removeActivity(day, activity) {
    const res = await fetch(`/api/trips/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'remove', day, activity }),
    });
    const data = await res.json();
    if (res.ok) setTrip(data.trip);
  }

  async function regenerateDay(day) {
    setBusyDay(day);
    const res = await fetch(`/api/trips/${id}/regenerate-day`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day, instructions: regenInstructions[day] || '' }),
    });
    const data = await res.json();
    if (res.ok) setTrip(data.trip);
    setBusyDay(null);
  }

  async function loadHotels() {
    setHotelsLoading(true);
    const res = await fetch(`/api/trips/${id}/hotels`, { method: 'POST' });
    const data = await res.json();
    if (res.ok) setTrip((prev) => ({ ...prev, hotels: data.hotels }));
    setHotelsLoading(false);
  }

  async function loadPackingList() {
    setPackingLoading(true);
    const res = await fetch(`/api/trips/${id}/packing-list`, { method: 'POST' });
    const data = await res.json();
    if (res.ok) setTrip((prev) => ({ ...prev, packingList: data.packingList }));
    setPackingLoading(false);
  }

  if (loading) return <p className="text-center py-16 text-gray-500">Loading trip...</p>;
  if (error) return <p className="text-center py-16 text-red-600">{error}</p>;
  if (!trip) return null;

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">{trip.destination}</h1>
        <p className="text-gray-600">{trip.numDays} days · {trip.budgetType} budget · {trip.interests.join(', ')}</p>
      </div>

      {/* Budget */}
      <div className="card">
        <h2 className="font-bold text-lg mb-3">Estimated Budget</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-sm">
          <div><p className="text-gray-500">Flights</p><p className="font-semibold">${trip.budget.flights}</p></div>
          <div><p className="text-gray-500">Stay</p><p className="font-semibold">${trip.budget.accommodation}</p></div>
          <div><p className="text-gray-500">Food</p><p className="font-semibold">${trip.budget.food}</p></div>
          <div><p className="text-gray-500">Activities</p><p className="font-semibold">${trip.budget.activities}</p></div>
          <div><p className="text-gray-500">Total</p><p className="font-bold text-teal">${trip.budget.total}</p></div>
        </div>
      </div>

      {/* Itinerary */}
      <div className="space-y-4">
        <h2 className="font-bold text-lg">Itinerary</h2>
        {trip.itineraryDays.map((d) => (
          <div key={d.day} className="card">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-bold">Day {d.day}: {d.title}</h3>
              <button
                onClick={() => regenerateDay(d.day)}
                disabled={busyDay === d.day}
                className="text-xs text-teal font-medium hover:underline disabled:opacity-50"
              >
                {busyDay === d.day ? 'Regenerating...' : 'Regenerate this day'}
              </button>
            </div>

            <ul className="space-y-1 mb-3">
              {d.activities.map((act, i) => (
                <li key={i} className="flex justify-between items-center text-sm bg-sand/60 rounded-lg px-3 py-2">
                  <span>{act}</span>
                  <button
                    onClick={() => removeActivity(d.day, act)}
                    className="text-red-500 text-xs hover:underline ml-3"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex gap-2 mb-2">
              <input
                className="input-field text-sm"
                placeholder="Add an activity..."
                value={newActivity[d.day] || ''}
                onChange={(e) => setNewActivity((prev) => ({ ...prev, [d.day]: e.target.value }))}
              />
              <button onClick={() => addActivity(d.day)} className="btn-secondary text-sm whitespace-nowrap">
                Add
              </button>
            </div>

            <input
              className="input-field text-xs"
              placeholder="Optional: instructions for regenerating this day (e.g. 'more outdoor activities')"
              value={regenInstructions[d.day] || ''}
              onChange={(e) => setRegenInstructions((prev) => ({ ...prev, [d.day]: e.target.value }))}
            />
          </div>
        ))}
      </div>

      {/* Hotels (bonus feature) */}
      <div className="card">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-bold text-lg">Recommended Hotels</h2>
          <button onClick={loadHotels} disabled={hotelsLoading} className="btn-secondary text-sm">
            {hotelsLoading ? 'Finding hotels...' : trip.hotels?.length ? 'Refresh' : 'Suggest hotels'}
          </button>
        </div>
        {trip.hotels?.length > 0 && (
          <div className="grid sm:grid-cols-3 gap-3">
            {trip.hotels.map((h, i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-3 text-sm">
                <p className="font-semibold">{h.name}</p>
                <p className="text-xs text-teal mb-1">{h.category}</p>
                <p className="text-gray-600 text-xs mb-1">{h.description}</p>
                <p className="font-medium">${h.estimatedPricePerNight}/night</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Smart Packing List - custom creative feature */}
      <div className="card">
        <div className="flex justify-between items-center mb-3">
          <div>
            <h2 className="font-bold text-lg">Smart Packing List</h2>
            <p className="text-xs text-gray-500">AI-generated based on your destination, trip length, and interests</p>
          </div>
          <button onClick={loadPackingList} disabled={packingLoading} className="btn-secondary text-sm whitespace-nowrap">
            {packingLoading ? 'Generating...' : trip.packingList ? 'Refresh' : 'Generate list'}
          </button>
        </div>
        {trip.packingList && (
          <div className="grid sm:grid-cols-3 gap-4">
            {trip.packingList.map((cat, i) => (
              <div key={i}>
                <p className="font-semibold text-sm mb-1">{cat.name}</p>
                <ul className="text-xs text-gray-600 list-disc list-inside space-y-0.5">
                  {cat.items.map((item, j) => <li key={j}>{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
