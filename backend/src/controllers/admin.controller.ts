import { Request, Response } from 'express';
import { query } from '../config/db';

export const getDashboardMetrics = async (req: Request, res: Response) => {
  try {
    const users = await query('SELECT id, name, email, role, is_active, created_at FROM users ORDER BY id DESC');
    const payments = await query('SELECT * FROM payments ORDER BY payment_date DESC');
    const subscriptions = await query('SELECT * FROM subscriptions WHERE status = \'active\'');
    const totalRevenue = await query('SELECT SUM(amount) as revenue FROM payments WHERE status = \'captured\'');
    const logs = await query('SELECT l.*, u.email FROM login_logs l JOIN users u ON l.user_id = u.id ORDER BY l.login_time DESC LIMIT 100');

    res.json({
      users: users.rows,
      payments: payments.rows,
      activeSubscriptionsCount: subscriptions.rows.length,
      revenue: totalRevenue.rows[0].revenue || 0,
      logs: logs.rows
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const toggleUserStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { is_active } = req.body;
  try {
    await query('UPDATE users SET is_active = $1 WHERE id = $2', [is_active, id]);
    res.json({ message: 'User status updated successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await query('DELETE FROM users WHERE id = $1', [id]);
    res.json({ message: 'User context deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};