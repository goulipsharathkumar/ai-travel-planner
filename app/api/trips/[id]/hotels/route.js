import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../../lib/authOptions';
import connectDB from '../../../../../lib/mongodb';
import Trip from '../../../../../models/Trip';
import { suggestHotels } from '../../../../../lib/groq';

export async function POST(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  await connectDB();
  const trip = await Trip.findOne({ _id: params.id, userId: session.user.id });
  if (!trip) return NextResponse.json({ error: 'Trip not found' }, { status: 404 });

  try {
    const result = await suggestHotels({ destination: trip.destination, budgetType: trip.budgetType });
    trip.hotels = result.hotels;
    await trip.save();
    return NextResponse.json({ hotels: trip.hotels });
  } catch (err) {
    console.error('Hotel suggestion error:', err);
    return NextResponse.json({ error: err.message || 'Failed to suggest hotels' }, { status: 500 });
  }
}
