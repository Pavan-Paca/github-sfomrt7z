import express from 'express';
import {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist
} from '../controllers/watchlistController.js';
import { authenticateToken } from '../middleware/auth.js';
import { dataLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// All watchlist routes require authentication
router.use(authenticateToken);

router.get('/', dataLimiter, getWatchlist);
router.post('/', dataLimiter, addToWatchlist);
router.delete('/:id', removeFromWatchlist);

export default router;