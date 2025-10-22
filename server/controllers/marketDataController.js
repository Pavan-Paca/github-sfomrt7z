import axios from 'axios';

// Mock market data for demonstration
const generateMockStockData = (symbol) => {
  const basePrice = 100 + Math.random() * 200;
  const change = (Math.random() - 0.5) * 10;
  const changePercent = (change / basePrice) * 100;
  
  return {
    symbol,
    price: basePrice,
    change,
    changePercent,
    high: basePrice + Math.random() * 5,
    low: basePrice - Math.random() * 5,
    open: basePrice + (Math.random() - 0.5) * 3,
    previousClose: basePrice - change,
    volume: Math.floor(Math.random() * 10000000),
    timestamp: Date.now()
  };
};

export const getStockQuote = async (req, res) => {
  try {
    const { symbol } = req.params;

    if (!symbol) {
      return res.status(400).json({ error: 'Symbol is required' });
    }

    // For demo purposes, return mock data
    // In production, you would integrate with real APIs like Finnhub, Alpha Vantage, etc.
    const stockData = generateMockStockData(symbol.toUpperCase());

    res.json(stockData);
  } catch (error) {
    console.error('Get stock quote error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMultipleQuotes = async (req, res) => {
  try {
    const { symbols } = req.query;

    if (!symbols) {
      return res.status(400).json({ error: 'Symbols parameter is required' });
    }

    const symbolList = symbols.split(',').map(s => s.trim().toUpperCase());
    
    if (symbolList.length > 50) {
      return res.status(400).json({ error: 'Maximum 50 symbols allowed' });
    }

    const quotes = symbolList.map(symbol => generateMockStockData(symbol));

    res.json(quotes);
  } catch (error) {
    console.error('Get multiple quotes error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMarketOverview = async (req, res) => {
  try {
    const majorIndices = ['SPY', 'QQQ', 'DIA', 'IWM'];
    const overview = majorIndices.map(symbol => generateMockStockData(symbol));

    res.json({
      indices: overview,
      marketStatus: 'open', // or 'closed', 'pre-market', 'after-hours'
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Get market overview error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const searchStocks = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || query.length < 1) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    // Mock search results
    const mockResults = [
      { symbol: 'AAPL', name: 'Apple Inc.', type: 'Common Stock', exchange: 'NASDAQ' },
      { symbol: 'MSFT', name: 'Microsoft Corporation', type: 'Common Stock', exchange: 'NASDAQ' },
      { symbol: 'GOOGL', name: 'Alphabet Inc.', type: 'Common Stock', exchange: 'NASDAQ' },
      { symbol: 'AMZN', name: 'Amazon.com Inc.', type: 'Common Stock', exchange: 'NASDAQ' },
      { symbol: 'META', name: 'Meta Platforms Inc.', type: 'Common Stock', exchange: 'NASDAQ' }
    ].filter(stock => 
      stock.symbol.toLowerCase().includes(query.toLowerCase()) ||
      stock.name.toLowerCase().includes(query.toLowerCase())
    );

    res.json(mockResults);
  } catch (error) {
    console.error('Search stocks error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};