import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { adminOnly, allRoles } from '../middleware/rbac.js';
import {
  getAllSettings,
  getProducerSettings,
  updateProducerSettings,
} from '../controllers/leadSettings.controller.js';

const router = Router();

router.use(protect);

// GET /lead-settings — admin: all producers; producer: self
router.get('/', allRoles, getAllSettings);

// GET /lead-settings/producer/:producerId — anyone authenticated (producer sees own only)
router.get('/producer/:producerId', allRoles, getProducerSettings);

// PUT /lead-settings/producer/:producerId — admin only
router.put('/producer/:producerId', adminOnly, updateProducerSettings);

export default router;
