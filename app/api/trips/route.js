import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/authOptions';
import connectDB from '../../../lib/mongodb';
import Trip from '../../../models/Trip';
import { generateItinerary } from '../../../lib/groq';

// GET /api/trips - returns only the logged-in user's trips (data isolation)
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  await connectDB();
  const trips = await Trip.find({ userId: session.user.id }).sort({ createdAt: -1 });

  return NextResponse.json({ trips });
}

// POST /api/trips - creates a new trip and generates its itinerary + budget via AI
export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  try {
    const { destination, numDays, budgetType, interests } = await req.json();

    if (!destination || !numDays || !budgetType || !interests?.length) {
      return NextResponse.json({ error: 'destination, numDays, budgetType, and at least one interest are required' }, { status: 400 });
    }

    if (numDays < 1 || numDays > 30) {
      return NextResponse.json({ error: 'numDays must be between 1 and 30' }, { status: 400 });
    }

    // Ask the AI agent for the itinerary + budget
    const aiResult = await generateItinerary({ destination, days: numDays, budgetType, interests });

    await connectDB();

    const trip = await Trip.create({
      userId: session.user.id,
      destination,
      numDays,
      budgetType,
      interests,
      itineraryDays: aiResult.days,
      budget: aiResult.budget,
    });

    return NextResponse.json({ trip }, { status: 201 });
  } catch (err) {
    console.error('Create trip error:', err);
    return NextResponse.json({ error: err.message || 'Failed to generate itinerary' }, { status: 500 });
  }
}
