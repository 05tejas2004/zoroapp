import { Request, Response } from 'express';
import { query } from '../config/db';

export const bookAppointment = async (req: Request, res: Response) => {
  const { user_name, email, appointment_date, appointment_time, reason } = req.body;
  const user = (req as any).user;
  try {
    const result = await query(
      `INSERT INTO appointments (user_id, user_name, email, appointment_date, appointment_time, reason)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [user.id, user_name || user.name, email || user.email, appointment_date, appointment_time, reason]
    );
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getMyAppointments = async (req: Request, res: Response) => {
  const user = (req as any).user;
  try {
    const result = await query(
      'SELECT * FROM appointments WHERE user_id = $1 ORDER BY appointment_date DESC, appointment_time DESC',
      [user.id]
    );
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllAppointments = async (req: Request, res: Response) => {
  try {
    const result = await query('SELECT * FROM appointments ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateAppointmentStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  const allowed = ['pending', 'confirmed', 'cancelled'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: 'Invalid status value' });
  }
  try {
    await query('UPDATE appointments SET status = $1 WHERE id = $2', [status, id]);
    res.json({ message: 'Appointment status updated' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
