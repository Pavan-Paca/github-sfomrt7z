import { supabase } from '../config/supabase.js';

export const getAlerts = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('alerts')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json(data);
  } catch (error) {
    console.error('Get alerts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createAlert = async (req, res) => {
  try {
    const { symbol, alertType, targetValue } = req.body;

    if (!symbol || !alertType || !targetValue) {
      return res.status(400).json({ error: 'Symbol, alert type, and target value are required' });
    }

    const validAlertTypes = ['price_above', 'price_below', 'percent_change'];
    if (!validAlertTypes.includes(alertType)) {
      return res.status(400).json({ error: 'Invalid alert type' });
    }

    const { data, error } = await supabase
      .from('alerts')
      .insert({
        user_id: req.user.id,
        symbol: symbol.toUpperCase(),
        alert_type: alertType,
        target_value: parseFloat(targetValue),
        is_active: true
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json(data);
  } catch (error) {
    console.error('Create alert error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const { targetValue, isActive } = req.body;

    const updateData = {};
    if (targetValue !== undefined) updateData.target_value = parseFloat(targetValue);
    if (isActive !== undefined) updateData.is_active = Boolean(isActive);

    const { data, error } = await supabase
      .from('alerts')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    if (!data) {
      return res.status(404).json({ error: 'Alert not found' });
    }

    res.json(data);
  } catch (error) {
    console.error('Update alert error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteAlert = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('alerts')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Alert deleted successfully' });
  } catch (error) {
    console.error('Delete alert error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};