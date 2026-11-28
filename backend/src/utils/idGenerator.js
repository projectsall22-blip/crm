import crypto from 'crypto';
import Counter from '../models/Counter.js';

/**
 * nextSeq — atomically increments the counter for a given entity+year
 * and returns the next sequence number.
 *
 * @param {string} entity  e.g. 'lead' | 'client'
 * @param {number} year    e.g. 2026
 * @returns {Promise<number>}
 */
async function nextSeq(entity, year) {
  const doc = await Counter.findOneAndUpdate(
    { _id: `${entity}_${year}` },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return doc.seq;
}

/**
 * generateSequentialId
 * Produces IDs like: 2026-0001, 2026-0002 … 2026-9999, 2027-0001 …
 *
 * @param {string} entity  'lead' | 'client' — determines counter bucket
 * @returns {Promise<string>}
 */
export async function generateSequentialId(entity) {
  const year = new Date().getFullYear();
  const seq  = await nextSeq(entity, year);
  return `${year}-${String(seq).padStart(4, '0')}`;
}

/**
 * generateId — legacy random ID for non-sequential entities (policy, task, etc.)
 * e.g. POL-20261114-AB12XY
 */
export function generateId(prefix = 'ID') {
  const now = new Date();
  const dateStr =
    now.getUTCFullYear().toString() +
    String(now.getUTCMonth() + 1).padStart(2, '0') +
    String(now.getUTCDate()).padStart(2, '0');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 6);
  return `${prefix}-${dateStr}-${rand}`;
}

/**
 * ids — convenience wrappers.
 * lead/client use sequential year-based IDs.
 * Everything else keeps the random date-based format.
 */
export const ids = {
  lead:      () => generateSequentialId('lead'),
  client:    () => generateSequentialId('client'),
  policy:    () => generateId('POL'),
  payment:   () => generateId('PMT'),
  commission:() => generateId('COM'),
  renewal:   () => generateId('RNW'),
  document:  () => generateId('DOC'),
  emailLog:  () => generateId('EML'),
  task:      () => generateId('TSK'),
};

export default generateId;
