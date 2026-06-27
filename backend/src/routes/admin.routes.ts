import { Router } from 'express';
import { getDashboardMetrics, toggleUserStatus, deleteUser } from '../controllers/admin.controller';
import { authenticateToken, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticateToken, requireAdmin);

router.get('/metrics', getDashboardMetrics);
router.patch('/users/:id/status', toggleUserStatus);
router.delete('/users/:id', deleteUser);

export default router;