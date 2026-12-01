import User from '../models/User.js';
import LeadSettings from '../models/LeadSettings.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { notFoundErr, badRequest } from '../utils/errors.js';

/**
 * GET /lead-settings
 * Admin: returns settings for ALL producers (create defaults if missing)
 * Producer: returns their own settings
 */
export const getAllSettings = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'admin';

  if (!isAdmin) {
    // Producer — return own settings only
    let settings = await LeadSettings.findOne({ producerId: req.user._id });
    if (!settings) {
      settings = await LeadSettings.create({ producerId: req.user._id });
    }
    return res.json({ settings });
  }

  // Admin — return all producers with their settings
  const producers = await User.find({ role: 'producer', isActive: true })
    .select('firstName lastName email')
    .lean();

  const result = await Promise.all(producers.map(async (p) => {
    let settings = await LeadSettings.findOne({ producerId: p._id }).lean();
    if (!settings) {
      // Create default settings on the fly
      settings = await LeadSettings.create({ producerId: p._id, updatedBy: null });
      settings = settings.toObject();
    }
    return { producer: p, settings };
  }));

  res.json({ data: result });
});

/**
 * GET /lead-settings/producer/:producerId
 * Returns settings for a specific producer (admin or the producer themselves)
 */
export const getProducerSettings = asyncHandler(async (req, res) => {
  const { producerId } = req.params;

  // Producers can only read their own settings
  if (req.user.role === 'producer' && producerId !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Access denied.' });
  }

  let settings = await LeadSettings.findOne({ producerId }).lean();
  if (!settings) {
    // Return defaults without persisting (may not exist yet)
    settings = {
      producerId,
      wonQuotesRequired:    true,
      wonChecklistRequired: true,
      lostQuotesRequired:   true,
    };
  }
  res.json({ settings });
});

/**
 * PUT /lead-settings/producer/:producerId
 * Admin only — update settings for a specific producer
 */
export const updateProducerSettings = asyncHandler(async (req, res) => {
  const { producerId } = req.params;
  const { wonQuotesRequired, wonChecklistRequired, lostQuotesRequired, notes } = req.body;

  // Validate producer exists
  const producer = await User.findById(producerId);
  if (!producer || producer.role !== 'producer') {
    throw badRequest('Producer not found.');
  }

  const settings = await LeadSettings.findOneAndUpdate(
    { producerId },
    {
      $set: {
        wonQuotesRequired:    wonQuotesRequired    !== undefined ? Boolean(wonQuotesRequired)    : undefined,
        wonChecklistRequired: wonChecklistRequired !== undefined ? Boolean(wonChecklistRequired) : undefined,
        lostQuotesRequired:   lostQuotesRequired   !== undefined ? Boolean(lostQuotesRequired)   : undefined,
        notes:                notes                !== undefined ? notes                         : undefined,
        updatedBy: req.user._id,
      },
    },
    { new: true, upsert: true, omitUndefined: true }
  );

  res.json({
    settings,
    message: `Settings updated for ${producer.firstName} ${producer.lastName}`,
  });
});
