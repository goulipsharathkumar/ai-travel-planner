'use client';

import { useState } from 'react';

const INTEREST_OPTIONS = ['Food', 'Culture', 'Adventure', 'Shopping', 'Nature', 'Nightlife', 'Relaxation'];

export default function TripForm({ onCreated }) {
  const [destination, setDestination] = useState('');
  const [numDays, setNumDays] = useState(3);
  const [budgetType, setBudgetType] = useState('Medium');
  const [interests, setInterests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function toggleInterest(interest) {
    setInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (interests.length === 0) {
      setError('Pick at least one interest');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination, numDays: Number(numDays), budgetType, interests }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to generate itinerary');
        setLoading(false);
        return;
      }

      onCreated(data.trip);
    } catch (err) {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-5">
      <h2 className="text-xl font-bold">Plan a new trip</h2>
      {error && <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">{error}</p>}

      <div>
        <label className="block text-sm font-medium mb-1">Destination</label>
        <input
          className="input-field"
          placeholder="e.g. Tokyo, Japan"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Number of days</label>
          <input
            type="number"
            min={1}
            max={30}
            className="input-field"
            value={numDays}
            onChange={(e) => setNumDays(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Budget</label>
          <select className="input-field" value={budgetType} onChange={(e) => setBudgetType(e.target.value)}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Interests</label>
        <div className="flex flex-wrap gap-2">
          {INTEREST_OPTIONS.map((interest) => (
            <button
              type="button"
              key={interest}
              onClick={() => toggleInterest(interest)}
              className={`px-3 py-1.5 rounded-full text-sm border transition ${
                interests.includes(interest)
                  ? 'bg-teal text-white border-teal'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-teal'
              }`}
            >
              {interest}
            </button>
          ))}
        </div>
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? 'Generating your itinerary with AI...' : 'Generate itinerary'}
      </button>
    </form>
  );
}
