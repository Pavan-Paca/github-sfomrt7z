import express from 'express';
import {
  getAlerts,
  createAlert,
  updateAlert,
  deleteAlert
} from '../controllers/alertsController.js';
import { authenticateToken } from '../middleware/auth.js';
import { dataLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// All alert routes require authentication
router.use(authenticateToken);

router.get('/', dataLimiter, getAlerts);
router.post('/', dataLimiter, createAlert);
router.put('/:id', dataLimiter, updateAlert);
router.delete('/:id', deleteAlert);

export default router;