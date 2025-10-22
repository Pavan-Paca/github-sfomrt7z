import express from 'express';
import {
  getStockQuote,
  getMultipleQuotes,
  getMarketOverview,
  searchStocks
} from '../controllers/marketDataController.js';
import { optionalAuth } from '../middleware/auth.js';
import { dataLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Market data routes with optional authentication
router.get('/quote/:symbol', optionalAuth, dataLimiter, getStockQuote);
router.get('/quotes', optionalAuth, dataLimiter, getMultipleQuotes);
router.get('/overview', optionalAuth, dataLimiter, getMarketOverview);
router.get('/search', optionalAuth, dataLimiter, searchStocks);

export default router;