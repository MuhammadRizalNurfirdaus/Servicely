import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication and USER role
router.use(authenticate);
router.use(authorize('USER'));

router.get('/dashboard', userController.getDashboard);
router.get('/orders', userController.getOrders);
router.post('/orders', userController.createOrder);
router.get('/orders/:id', userController.getOrderById);
router.put('/orders/:id/cancel', userController.cancelOrder);
router.post('/orders/:orderId/review', userController.createReview);
router.post('/orders/:orderId/pay', userController.simulatePayment);  // Simulated payment
router.get('/categories', userController.getCategories);

export default router;
