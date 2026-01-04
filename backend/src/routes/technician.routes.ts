import { Router } from 'express';
import * as technicianController from '../controllers/technician.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication and TECHNICIAN role
router.use(authenticate);
router.use(authorize('TECHNICIAN'));

router.get('/dashboard', technicianController.getDashboard);
router.get('/orders', technicianController.getOrders);
router.get('/orders/:id', technicianController.getOrderById);
router.put('/orders/:id/status', technicianController.updateOrderStatus);
router.put('/profile', technicianController.updateProfile);

export default router;
