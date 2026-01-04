import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getDashboard = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const technicianId = req.user!.id;

        const [
            totalAssigned,
            pendingOrders,
            inProgressOrders,
            completedOrders,
            recentOrders
        ] = await Promise.all([
            prisma.serviceOrder.count({ where: { technicianId } }),
            prisma.serviceOrder.count({ where: { technicianId, status: 'PENDING' } }),
            prisma.serviceOrder.count({ where: { technicianId, status: 'IN_PROGRESS' } }),
            prisma.serviceOrder.count({ where: { technicianId, status: 'COMPLETED' } }),
            prisma.serviceOrder.findMany({
                where: { technicianId },
                include: {
                    user: { select: { id: true, name: true, phone: true, address: true } },
                    category: true
                },
                orderBy: { createdAt: 'desc' },
                take: 10
            })
        ]);

        res.json({
            stats: {
                totalAssigned,
                pendingOrders,
                inProgressOrders,
                completedOrders
            },
            recentOrders
        });
    } catch (error) {
        console.error('Technician dashboard error:', error);
        res.status(500).json({ error: 'Failed to get dashboard data' });
    }
};

export const getOrders = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const technicianId = req.user!.id;
        const { status, page = '1', limit = '10' } = req.query;

        const where: any = { technicianId };
        if (status) where.status = status;

        const [orders, total] = await Promise.all([
            prisma.serviceOrder.findMany({
                where,
                include: {
                    user: { select: { id: true, name: true, phone: true, address: true } },
                    category: true,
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
        console.error('Get technician orders error:', error);
        res.status(500).json({ error: 'Failed to get orders' });
    }
};

export const getOrderById = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const technicianId = req.user!.id;
        const { id } = req.params;

        const order = await prisma.serviceOrder.findFirst({
            where: { id, technicianId },
            include: {
                user: { select: { id: true, name: true, phone: true, address: true, email: true } },
                category: true,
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

export const updateOrderStatus = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const technicianId = req.user!.id;
        const { id } = req.params;
        const { status, notes, price } = req.body;

        // Verify order belongs to technician
        const existingOrder = await prisma.serviceOrder.findFirst({
            where: { id, technicianId }
        });

        if (!existingOrder) {
            res.status(404).json({ error: 'Order not found' });
            return;
        }

        // Validate status transition
        const validTransitions: Record<string, string[]> = {
            PENDING: ['CONFIRMED', 'IN_PROGRESS'],
            CONFIRMED: ['IN_PROGRESS', 'CANCELLED'],
            IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
            COMPLETED: [],
            CANCELLED: []
        };

        if (!validTransitions[existingOrder.status]?.includes(status)) {
            res.status(400).json({
                error: `Cannot transition from ${existingOrder.status} to ${status}`
            });
            return;
        }

        const updateData: any = { status };
        if (notes) updateData.notes = notes;
        if (price !== undefined) updateData.price = price;
        if (status === 'COMPLETED') updateData.completedDate = new Date();

        const order = await prisma.serviceOrder.update({
            where: { id },
            data: updateData,
            include: {
                user: { select: { id: true, name: true, phone: true } },
                category: true
            }
        });

        res.json({ message: 'Order status updated', order });
    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({ error: 'Failed to update order status' });
    }
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const technicianId = req.user!.id;
        const { name, phone, address, avatar } = req.body;

        const user = await prisma.user.update({
            where: { id: technicianId },
            data: { name, phone, address, avatar },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                address: true,
                role: true,
                avatar: true
            }
        });

        res.json({ message: 'Profile updated', user });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
};
