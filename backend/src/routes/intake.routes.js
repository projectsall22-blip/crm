import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { protect } from '../middleware/auth.js';
import { allRoles } from '../middleware/rbac.js';
import {
  sendIntakeLink,
  verifyIntakeToken,
  submitIntakeForm,
  selfSubmitIntake,
  getIntakeStatus,
} from '../controllers/intake.controller.js';

const router = Router();

// Rate limit for public submission — 10 per 15 min per IP
const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Too many submissions. Please wait 15 minutes.' },
});

// ── Public routes (no auth — client uses these) ──────────────
router.get('/intake/:token',         verifyIntakeToken);
router.post('/intake/:token/submit', submitLimiter, submitIntakeForm);

// ── Protected routes (producer/admin use these) ──────────────
router.post('/leads/:id/intake/send',        protect, allRoles, sendIntakeLink);
router.post('/leads/:id/intake/self-submit', protect, allRoles, selfSubmitIntake);
router.get('/leads/:id/intake/status',       protect, allRoles, getIntakeStatus);

export default router;
