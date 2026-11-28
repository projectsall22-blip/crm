import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * Counter model — stores per-year sequential counters for human-readable IDs.
 * Key format: "<entity>_<year>"  e.g. "lead_2026", "client_2026"
 * Uses findOneAndUpdate with $inc for atomic, race-condition-safe increments.
 */
const counterSchema = new Schema({
  _id:  { type: String, required: true }, // e.g. "lead_2026"
  seq:  { type: Number, default: 0 },
});

export default mongoose.model('Counter', counterSchema);
