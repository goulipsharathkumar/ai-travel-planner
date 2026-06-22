import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true }, // stored as a bcrypt hash, never plain text
  },
  { timestamps: true }
);

// Prevents Next.js hot-reload from redefining the model every time in dev mode
export default mongoose.models.User || mongoose.model('User', UserSchema);
