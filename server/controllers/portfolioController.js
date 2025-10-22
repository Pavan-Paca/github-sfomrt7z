import { supabase } from '../config/supabase.js';

export const getPortfolio = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('portfolios')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json(data);
  } catch (error) {
    console.error('Get portfolio error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const addToPortfolio = async (req, res) => {
  try {
    const { symbol, quantity, buyPrice, currentPrice } = req.body;

    if (!symbol || !quantity || !buyPrice) {
      return res.status(400).json({ error: 'Symbol, quantity, and buy price are required' });
    }

    const { data, error } = await supabase
      .from('portfolios')
      .insert({
        user_id: req.user.id,
        symbol: symbol.toUpperCase(),
        quantity: parseFloat(quantity),
        buy_price: parseFloat(buyPrice),
        current_price: currentPrice ? parseFloat(currentPrice) : parseFloat(buyPrice)
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json(data);
  } catch (error) {
    console.error('Add to portfolio error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updatePortfolioItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, buyPrice, currentPrice } = req.body;

    const updateData = {};
    if (quantity !== undefined) updateData.quantity = parseFloat(quantity);
    if (buyPrice !== undefined) updateData.buy_price = parseFloat(buyPrice);
    if (currentPrice !== undefined) updateData.current_price = parseFloat(currentPrice);
    updateData.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('portfolios')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    if (!data) {
      return res.status(404).json({ error: 'Portfolio item not found' });
    }

    res.json(data);
  } catch (error) {
    console.error('Update portfolio error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const removeFromPortfolio = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('portfolios')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Portfolio item removed successfully' });
  } catch (error) {
    console.error('Remove from portfolio error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getPortfolioSummary = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('portfolios')
      .select('quantity, buy_price, current_price')
      .eq('user_id', req.user.id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    const summary = data.reduce((acc, item) => {
      const totalValue = item.quantity * (item.current_price || item.buy_price);
      const totalInvestment = item.quantity * item.buy_price;
      const profitLoss = totalValue - totalInvestment;

      acc.totalValue += totalValue;
      acc.totalInvestment += totalInvestment;
      acc.totalProfitLoss += profitLoss;

      return acc;
    }, {
      totalValue: 0,
      totalInvestment: 0,
      totalProfitLoss: 0
    });

    summary.totalProfitLossPercent = summary.totalInvestment > 0 
      ? (summary.totalProfitLoss / summary.totalInvestment) * 100 
      : 0;

    res.json(summary);
  } catch (error) {
    console.error('Get portfolio summary error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};