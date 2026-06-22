import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../../lib/authOptions';
import connectDB from '../../../../../lib/mongodb';
import Trip from '../../../../../models/Trip';
import { regenerateDay } from '../../../../../lib/groq';

// POST /api/trips/:id/regenerate-day
// Body: { day: 3, instructions: "more outdoor activities" }
export async function POST(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  try {
    const { day, instructions } = await req.json();
    if (!day) return NextResponse.json({ error: 'day number is required' }, { status: 400 });

    await connectDB();
    const trip = await Trip.findOne({ _id: params.id, userId: session.user.id });
    if (!trip) return NextResponse.json({ error: 'Trip not found' }, { status: 404 });

    const newDay = await regenerateDay({
      destination: trip.destination,
      dayNumber: day,
      totalDays: trip.numDays,
      budgetType: trip.budgetType,
      interests: trip.interests,
      instructions,
    });

    const idx = trip.itineraryDays.findIndex((d) => d.day === day);
    if (idx === -1) {
      return NextResponse.json({ error: `Day ${day} does not exist in this trip` }, { status: 400 });
    }
    trip.itineraryDays[idx] = newDay;

    await trip.save();
    return NextResponse.json({ trip });
  } catch (err) {
    console.error('Regenerate day error:', err);
    return NextResponse.json({ error: err.message || 'Failed to regenerate day' }, { status: 500 });
  }
}
