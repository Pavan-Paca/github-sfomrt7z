import express from 'express';
import {
  getPortfolio,
  addToPortfolio,
  updatePortfolioItem,
  removeFromPortfolio,
  getPortfolioSummary
} from '../controllers/portfolioController.js';
import { authenticateToken } from '../middleware/auth.js';
import { dataLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// All portfolio routes require authentication
router.use(authenticateToken);

router.get('/', dataLimiter, getPortfolio);
router.post('/', dataLimiter, addToPortfolio);
router.put('/:id', dataLimiter, updatePortfolioItem);
router.delete('/:id', removeFromPortfolio);
router.get('/summary', dataLimiter, getPortfolioSummary);

export default router;