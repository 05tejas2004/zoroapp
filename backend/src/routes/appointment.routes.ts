import { Router } from 'express';
import { bookAppointment, getMyAppointments, getAllAppointments, updateAppointmentStatus } from '../controllers/appointment.controller';
import { authenticateToken, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticateToken);
router.post('/', bookAppointment);
router.get('/my', getMyAppointments);
router.get('/', requireAdmin, getAllAppointments);
router.patch('/:id/status', requireAdmin, updateAppointmentStatus);

export default router;
