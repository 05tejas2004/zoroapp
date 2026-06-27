import { Response } from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { AuthRequest } from '../middleware/auth.middleware';
import { query } from '../config/db';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID as string,
  key_secret: process.env.RAZORPAY_KEY_SECRET as string,
});

const planDetails: Record<string, { amount: number; days: number }> = {
  Monthly: { amount: 2900, days: 30 },
  Quarterly: { amount: 7900, days: 90 },
  Yearly: { amount: 24900, days: 365 },
};

export const createOrder = async (req: AuthRequest, res: Response) => {
  const { planName } = req.body;
  const selectedPlan = planDetails[planName];

  if (!selectedPlan) return res.status(400).json({ message: 'Invalid Plan selected' });

  try {
    const order = await razorpay.orders.create({
      amount: selectedPlan.amount,
      currency: 'INR',
      receipt: `receipt_user_${req.user?.id}_${Date.now()}`,
    });

    await query(
      'INSERT INTO payments (user_id, payment_gateway_id, amount, status) VALUES ($1, $2, $3, $4)',
      [req.user?.id, order.id, selectedPlan.amount / 100, 'pending']
    );

    res.json({ orderId: order.id, amount: order.amount, currency: order.currency });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const verifySignature = async (req: AuthRequest, res: Response) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planName } = req.body;
  const userId = req.user?.id;

  const generatedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET as string)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (generatedSignature !== razorpay_signature) {
    await query('UPDATE payments SET status = $1 WHERE payment_gateway_id = $2', ['failed', razorpay_order_id]);
    return res.status(400).json({ message: 'Payment verification failed' });
  }

  try {
    await query('BEGIN');

    await query('UPDATE payments SET status = $1 WHERE payment_gateway_id = $2', ['captured', razorpay_order_id]);

    const selectedPlan = planDetails[planName];
    const startDate = new Date();
    const expiryDate = new Date();
    expiryDate.setDate(startDate.getDate() + selectedPlan.days);

    await query(
      `INSERT INTO subscriptions (user_id, plan_name, price, status, start_date, expiry_date)
       VALUES ($1, $2, $3, 'active', $4, $5)
       ON CONFLICT (id) DO UPDATE SET 
       plan_name = EXCLUDED.plan_name, price = EXCLUDED.price, status = 'active', start_date = EXCLUDED.start_date, expiry_date = EXCLUDED.expiry_date`,
       [userId, planName, selectedPlan.amount / 100, startDate, expiryDate]
    );

    await query('COMMIT');
    res.json({ message: 'Subscription successfully activated' });
  } catch (error: any) {
    await query('ROLLBACK');
    res.status(500).json({ error: error.message });
  }
};