import { Router } from 'express';
import { register, login, forgotPassword, resetPassword, checkStatus } from '../controllers/auth.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/status', authenticateToken, checkStatus);

export default router;