import mongoose from 'mongoose';

const DaySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true },
    title: { type: String, default: '' },
    activities: { type: [String], default: [] },
  },
  { _id: false }
);

const BudgetSchema = new mongoose.Schema(
  {
    flights: { type: Number, default: 0 },
    accommodation: { type: Number, default: 0 },
    food: { type: Number, default: 0 },
    activities: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
  },
  { _id: false }
);

const HotelSchema = new mongoose.Schema(
  {
    name: String,
    category: String,
    description: String,
    estimatedPricePerNight: Number,
  },
  { _id: false }
);

const TripSchema = new mongoose.Schema(
  {
    // CRITICAL for data isolation: every trip is tied to exactly one user.
    // Every query in the API must filter by this field so users can never see others' trips.
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    destination: { type: String, required: true },
    numDays: { type: Number, required: true },
    budgetType: { type: String, enum: ['Low', 'Medium', 'High'], required: true },
    interests: { type: [String], default: [] },

    itineraryDays: { type: [DaySchema], default: [] },
    budget: { type: BudgetSchema, default: () => ({}) },
    hotels: { type: [HotelSchema], default: [] },
    packingList: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.Trip || mongoose.model('Trip', TripSchema);
