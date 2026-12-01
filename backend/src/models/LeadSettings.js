import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * LeadSettings — per-producer configuration for Won/Lost modal requirements.
 * One document per producer. If none exists, defaults apply (all mandatory).
 */
const leadSettingsSchema = new Schema(
  {
    producerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    // Won modal requirements
    wonQuotesRequired:    { type: Boolean, default: true },
    wonChecklistRequired: { type: Boolean, default: true },
    // Lost modal requirements
    lostQuotesRequired:   { type: Boolean, default: true },
    // Updated by admin
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    notes:     { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('LeadSettings', leadSettingsSchema);
