import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import {
  getOverview,
  getProducerReports,
  getYearlyLeads,
  getClientAssignments,
  exportYearlyLeads,
  exportProducerPerformance,
  exportClientAssignments,
} from '../controllers/report.controller.js';

const router = Router();

router.use(protect);

router.get('/overview',                  getOverview);
router.get('/producers',                 authorize('admin', 'manager'), getProducerReports);
router.get('/yearly-leads',              authorize('admin', 'manager'), getYearlyLeads);
router.get('/client-assignments',        authorize('admin'),            getClientAssignments);
router.get('/export/yearly-leads',       authorize('admin', 'manager'), exportYearlyLeads);
router.get('/export/producer-performance', authorize('admin', 'manager'), exportProducerPerformance);
router.get('/export/client-assignments', authorize('admin'),            exportClientAssignments);

export default router;
