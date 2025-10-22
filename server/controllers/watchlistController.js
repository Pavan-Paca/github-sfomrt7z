import { supabase } from '../config/supabase.js';

export const getWatchlist = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('watchlists')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json(data);
  } catch (error) {
    console.error('Get watchlist error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const addToWatchlist = async (req, res) => {
  try {
    const { symbol, name } = req.body;

    if (!symbol) {
      return res.status(400).json({ error: 'Symbol is required' });
    }

    // Check if symbol already exists in user's watchlist
    const { data: existing } = await supabase
      .from('watchlists')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('symbol', symbol.toUpperCase())
      .single();

    if (existing) {
      return res.status(400).json({ error: 'Symbol already in watchlist' });
    }

    const { data, error } = await supabase
      .from('watchlists')
      .insert({
        user_id: req.user.id,
        symbol: symbol.toUpperCase(),
        name: name || null
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json(data);
  } catch (error) {
    console.error('Add to watchlist error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const removeFromWatchlist = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('watchlists')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Item removed from watchlist successfully' });
  } catch (error) {
    console.error('Remove from watchlist error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};