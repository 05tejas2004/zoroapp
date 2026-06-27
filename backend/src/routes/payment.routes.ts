import { Router } from 'express';
import { createOrder, verifySignature } from '../controllers/payment.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.post('/create-order', authenticateToken, createOrder);
router.post('/verify', authenticateToken, verifySignature);

export default router;