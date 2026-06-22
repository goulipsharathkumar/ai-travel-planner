import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../lib/authOptions';
import connectDB from '../../../../lib/mongodb';
import Trip from '../../../../models/Trip';

// Shared helper: fetches a trip but ONLY if it belongs to the logged-in user.
// This is the core of our authorization model - it's impossible to fetch,
// edit, or delete a trip you don't own, because the query itself filters on userId.
async function getOwnedTrip(tripId, userId) {
  return Trip.findOne({ _id: tripId, userId });
}

export async function GET(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  await connectDB();
  const trip = await getOwnedTrip(params.id, session.user.id);

  if (!trip) {
    // Same error whether the trip doesn't exist OR belongs to someone else -
    // this avoids leaking which trip IDs exist in the system
    return NextResponse.json({ error: 'Trip not found' }, { status: 404 });
  }

  return NextResponse.json({ trip });
}

// PATCH /api/trips/:id - supports adding or removing an activity from a specific day
// Body: { action: 'add' | 'remove', day: 2, activity: 'Visit the museum' }
export async function PATCH(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  try {
    const { action, day, activity } = await req.json();

    await connectDB();
    const trip = await getOwnedTrip(params.id, session.user.id);
    if (!trip) return NextResponse.json({ error: 'Trip not found' }, { status: 404 });

    const dayEntry = trip.itineraryDays.find((d) => d.day === day);
    if (!dayEntry) return NextResponse.json({ error: `Day ${day} not found in this trip` }, { status: 400 });

    if (action === 'add') {
      if (!activity) return NextResponse.json({ error: 'activity text is required to add' }, { status: 400 });
      dayEntry.activities.push(activity);
    } else if (action === 'remove') {
      dayEntry.activities = dayEntry.activities.filter((a) => a !== activity);
    } else {
      return NextResponse.json({ error: "action must be 'add' or 'remove'" }, { status: 400 });
    }

    await trip.save();
    return NextResponse.json({ trip });
  } catch (err) {
    console.error('Edit trip error:', err);
    return NextResponse.json({ error: 'Failed to update trip' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  await connectDB();
  const trip = await getOwnedTrip(params.id, session.user.id);
  if (!trip) return NextResponse.json({ error: 'Trip not found' }, { status: 404 });

  await trip.deleteOne();
  return NextResponse.json({ message: 'Trip deleted' });
}
