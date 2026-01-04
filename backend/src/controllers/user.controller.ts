import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getDashboard = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user!.id;

        const [totalOrders, pendingOrders, completedOrders, recentOrders] = await Promise.all([
            prisma.serviceOrder.count({ where: { userId } }),
            prisma.serviceOrder.count({ where: { userId, status: 'PENDING' } }),
            prisma.serviceOrder.count({ where: { userId, status: 'COMPLETED' } }),
            prisma.serviceOrder.findMany({
                where: { userId },
                include: {
                    category: true,
                    technician: { select: { id: true, name: true, avatar: true } }
                },
                orderBy: { createdAt: 'desc' },
                take: 5
            })
        ]);

        res.json({
            stats: {
                totalOrders,
                pendingOrders,
                completedOrders,
                inProgressOrders: totalOrders - pendingOrders - completedOrders
            },
            recentOrders
        });
    } catch (error) {
        console.error('Get dashboard error:', error);
        res.status(500).json({ error: 'Failed to get dashboard data' });
    }
};

export const getOrders = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user!.id;
        const { status, page = '1', limit = '10' } = req.query;

        const where: any = { userId };
        if (status) {
            where.status = status;
        }

        const [orders, total] = await Promise.all([
            prisma.serviceOrder.findMany({
                where,
                include: {
                    category: true,
                    technician: { select: { id: true, name: true, phone: true, avatar: true } },
                    review: true
                },
                orderBy: { createdAt: 'desc' },
                skip: (parseInt(page as string) - 1) * parseInt(limit as string),
                take: parseInt(limit as string)
            }),
            prisma.serviceOrder.count({ where })
        ]);

        res.json({
            orders,
            pagination: {
                page: parseInt(page as string),
                limit: parseInt(limit as string),
                total,
                totalPages: Math.ceil(total / parseInt(limit as string))
            }
        });
    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({ error: 'Failed to get orders' });
    }
};

export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user!.id;
        const { categoryId, title, description, address, paymentMethod } = req.body;

        // Verify category exists
        const category = await prisma.serviceCategory.findUnique({ where: { id: categoryId } });
        if (!category) {
            res.status(400).json({ error: 'Invalid category' });
            return;
        }

        const order = await prisma.serviceOrder.create({
            data: {
                userId,
                categoryId,
                title,
                description,
                address,
                paymentMethod: paymentMethod || 'TRANSFER',
                status: 'PENDING'
            },
            include: {
                category: true
            }
        });

        res.status(201).json({ message: 'Order created', order });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ error: 'Failed to create order' });
    }
};

export const getOrderById = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user!.id;
        const { id } = req.params;

        const order = await prisma.serviceOrder.findFirst({
            where: { id, userId },
            include: {
                category: true,
                technician: { select: { id: true, name: true, phone: true, avatar: true } },
                review: true
            }
        });

        if (!order) {
            res.status(404).json({ error: 'Order not found' });
            return;
        }

        res.json({ order });
    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({ error: 'Failed to get order' });
    }
};

export const cancelOrder = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user!.id;
        const { id } = req.params;

        const order = await prisma.serviceOrder.findFirst({
            where: { id, userId }
        });

        if (!order) {
            res.status(404).json({ error: 'Order not found' });
            return;
        }

        if (order.status !== 'PENDING') {
            res.status(400).json({ error: 'Only pending orders can be cancelled' });
            return;
        }

        const updatedOrder = await prisma.serviceOrder.update({
            where: { id },
            data: { status: 'CANCELLED' }
        });

        res.json({ message: 'Order cancelled', order: updatedOrder });
    } catch (error) {
        console.error('Cancel order error:', error);
        res.status(500).json({ error: 'Failed to cancel order' });
    }
};

export const createReview = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user!.id;
        const { orderId } = req.params;
        const { rating, comment } = req.body;

        // Verify order exists and belongs to user
        const order = await prisma.serviceOrder.findFirst({
            where: { id: orderId, userId, status: 'COMPLETED' }
        });

        if (!order) {
            res.status(404).json({ error: 'Completed order not found' });
            return;
        }

        // Check if review already exists
        const existingReview = await prisma.review.findUnique({ where: { orderId } });
        if (existingReview) {
            res.status(400).json({ error: 'Review already exists for this order' });
            return;
        }

        const review = await prisma.review.create({
            data: {
                orderId,
                userId,
                rating,
                comment
            }
        });

        res.status(201).json({ message: 'Review created', review });
    } catch (error) {
        console.error('Create review error:', error);
        res.status(500).json({ error: 'Failed to create review' });
    }
};

export const getCategories = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const categories = await prisma.serviceCategory.findMany({
            where: { isActive: true },
            orderBy: { name: 'asc' }
        });

        res.json({ categories });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ error: 'Failed to get categories' });
    }
};

// Simulated payment - instantly marks as paid without real validation
export const simulatePayment = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user!.id;
        const { orderId } = req.params;

        // Find the order
        const order = await prisma.serviceOrder.findFirst({
            where: { id: orderId, userId }
        });

        if (!order) {
            res.status(404).json({ error: 'Order not found' });
            return;
        }

        if (order.paymentMethod === 'COD') {
            res.status(400).json({ error: 'COD orders do not require upfront payment' });
            return;
        }

        // Simulate payment delay (500ms)
        await new Promise(resolve => setTimeout(resolve, 500));

        // Update payment status to PAID
        const updatedOrder = await prisma.serviceOrder.update({
            where: { id: orderId },
            data: { paymentStatus: 'PAID' },
            include: {
                category: true,
                user: { select: { id: true, name: true, email: true } }
            }
        });

        res.json({
            success: true,
            message: 'Pembayaran berhasil! Pesanan Anda akan segera diproses.',
            order: updatedOrder
        });
    } catch (error) {
        console.error('Simulate payment error:', error);
        res.status(500).json({ error: 'Failed to process payment' });
    }
};
