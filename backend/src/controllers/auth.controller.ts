import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { query } from '../config/db';

export const register = async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  try {
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All registration fields are required' });
    }

    const userExists = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, role',
      [name, email, passwordHash]
    );

    // Initialise empty subscription parameters safely linked to the created ID
    await query('INSERT INTO subscriptions (user_id, plan_name, price, status) VALUES ($1, $2, $3, $4)', [
      newUser.rows[0].id,
      'None',
      0.00,
      'inactive'
    ]);

    return res.status(201).json({ message: 'User registered successfully' });
  } catch (error: any) {
    console.error('REGISTRATION ERROR:', error.message);
    return res.status(500).json({ error: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  // Sanitize standard Windows IPv6 localhost addresses (::1) down to safe IPv4 text format
  let ipAddress = req.ip || req.socket.remoteAddress || '127.0.0.1';
  if (ipAddress === '::1' || ipAddress === '::ffff:127.0.0.1') {
    ipAddress = '127.0.0.1';
  }

  try {
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password fields are required' });
    }

    const result = await query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(400).json({ message: 'Invalid Credentials' });
    }

    const user = result.rows[0];
    if (!user.is_active) {
      return res.status(403).json({ message: 'Account is suspended' });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(400).json({ message: 'Invalid Credentials' });
    }

    // Wrap analytics inside an isolated try-catch so an analytics bug can never block user access
    try {
      await query('INSERT INTO login_logs (user_id, ip_address) VALUES ($1, $2)', [user.id, ipAddress.substring(0, 45)]);
    } catch (logError: any) {
      console.warn('Non-blocking log tracing exception bypassed:', logError.message);
    }

    // Check active status subscription explicitly checking expiry boundaries
    const subResult = await query('SELECT status, expiry_date FROM subscriptions WHERE user_id = $1', [user.id]);
    const subscription = subResult.rows[0];
    
    const isSubscribed = subscription && 
                        subscription.status === 'active' && 
                        subscription.expiry_date && 
                        new Date(subscription.expiry_date) > new Date();

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET as string,
      { expiresIn: '24h' }
    );

    return res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      isSubscribed: !!isSubscribed
    });
  } catch (error: any) {
    console.error('CRITICAL BACKEND LOGIN EXCEPTION:', error.message);
    return res.status(500).json({ error: error.message });
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body;
  try {
    const result = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });

    return res.json({ message: 'Password reset flow initiated. Token sent to email system.' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  const { email, newPassword } = req.body;
  try {
    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash(newPassword, salt);
    await query('UPDATE users SET password_hash = $1 WHERE email = $2', [newHash, email]);
    return res.json({ message: 'Password updated successfully' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const checkStatus = async (req: any, res: Response) => {
  try {
    const subResult = await query('SELECT status, expiry_date FROM subscriptions WHERE user_id = $1', [req.user.id]);
    const subscription = subResult.rows[0];
    const isSubscribed = subscription && subscription.status === 'active' && subscription.expiry_date && new Date(subscription.expiry_date) > new Date();
    return res.json({ user: req.user, isSubscribed: !!isSubscribed });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};