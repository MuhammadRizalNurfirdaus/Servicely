import { Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/database';
import { AuthRequest } from '../middlewares/auth.middleware';

// Dashboard Stats
export const getDashboard = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const [
            totalUsers,
            totalTechnicians,
            totalOrders,
            totalRevenue,
            pendingOrders,
            completedOrders,
            recentOrders,
            recentUsers
        ] = await Promise.all([
            prisma.user.count({ where: { role: 'USER' } }),
            prisma.user.count({ where: { role: 'TECHNICIAN' } }),
            prisma.serviceOrder.count(),
            prisma.serviceOrder.aggregate({
                where: { status: 'COMPLETED' },
                _sum: { price: true }
            }),
            prisma.serviceOrder.count({ where: { status: 'PENDING' } }),
            prisma.serviceOrder.count({ where: { status: 'COMPLETED' } }),
            prisma.serviceOrder.findMany({
                include: {
                    user: { select: { id: true, name: true, email: true } },
                    category: true,
                    technician: { select: { id: true, name: true } }
                },
                orderBy: { createdAt: 'desc' },
                take: 10
            }),
            prisma.user.findMany({
                where: { role: 'USER' },
                select: { id: true, name: true, email: true, createdAt: true },
                orderBy: { createdAt: 'desc' },
                take: 5
            })
        ]);

        res.json({
            stats: {
                totalUsers,
                totalTechnicians,
                totalOrders,
                totalRevenue: totalRevenue._sum.price || 0,
                pendingOrders,
                completedOrders
            },
            recentOrders,
            recentUsers
        });
    } catch (error) {
        console.error('Admin dashboard error:', error);
        res.status(500).json({ error: 'Failed to get dashboard data' });
    }
};

// User Management
export const getUsers = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { role, search, page = '1', limit = '10' } = req.query;

        const where: any = {};
        if (role) where.role = role;
        if (search) {
            where.OR = [
                { name: { contains: search as string, mode: 'insensitive' } },
                { email: { contains: search as string, mode: 'insensitive' } }
            ];
        }

        const [users, total] = await Promise.all([
            prisma.user.findMany({
                where,
                select: {
                    id: true,
                    email: true,
                    name: true,
                    phone: true,
                    role: true,
                    avatar: true,
                    createdAt: true,
                    _count: { select: { orders: true, assignedOrders: true } }
                },
                orderBy: { createdAt: 'desc' },
                skip: (parseInt(page as string) - 1) * parseInt(limit as string),
                take: parseInt(limit as string)
            }),
            prisma.user.count({ where })
        ]);

        res.json({
            users,
            pagination: {
                page: parseInt(page as string),
                limit: parseInt(limit as string),
                total,
                totalPages: Math.ceil(total / parseInt(limit as string))
            }
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ error: 'Failed to get users' });
    }
};

export const createUser = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { email, password, name, phone, role } = req.body;

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            res.status(400).json({ error: 'Email already registered' });
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                phone,
                role: role || 'USER'
            },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                role: true,
                createdAt: true
            }
        });

        res.status(201).json({ message: 'User created', user });
    } catch (error) {
        console.error('Create user error:', error);
        res.status(500).json({ error: 'Failed to create user' });
    }
};

export const updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { name, phone, role, address } = req.body;

        const user = await prisma.user.update({
            where: { id },
            data: { name, phone, role, address },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                role: true,
                address: true
            }
        });

        res.json({ message: 'User updated', user });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ error: 'Failed to update user' });
    }
};

export const deleteUser = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        await prisma.user.delete({ where: { id } });

        res.json({ message: 'User deleted' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ error: 'Failed to delete user' });
    }
};

// Category Management
export const getCategories = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const categories = await prisma.serviceCategory.findMany({
            include: { _count: { select: { orders: true } } },
            orderBy: { name: 'asc' }
        });

        res.json({ categories });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ error: 'Failed to get categories' });
    }
};

export const createCategory = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { name, description, icon } = req.body;

        const category = await prisma.serviceCategory.create({
            data: { name, description, icon }
        });

        res.status(201).json({ message: 'Category created', category });
    } catch (error) {
        console.error('Create category error:', error);
        res.status(500).json({ error: 'Failed to create category' });
    }
};

export const updateCategory = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { name, description, icon, isActive } = req.body;

        const category = await prisma.serviceCategory.update({
            where: { id },
            data: { name, description, icon, isActive }
        });

        res.json({ message: 'Category updated', category });
    } catch (error) {
        console.error('Update category error:', error);
        res.status(500).json({ error: 'Failed to update category' });
    }
};

export const deleteCategory = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        await prisma.serviceCategory.delete({ where: { id } });

        res.json({ message: 'Category deleted' });
    } catch (error) {
        console.error('Delete category error:', error);
        res.status(500).json({ error: 'Failed to delete category' });
    }
};

// Order Management
export const getOrders = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { status, page = '1', limit = '10' } = req.query;

        const where: any = {};
        if (status) where.status = status;

        const [orders, total] = await Promise.all([
            prisma.serviceOrder.findMany({
                where,
                include: {
                    user: { select: { id: true, name: true, email: true, phone: true } },
                    category: true,
                    technician: { select: { id: true, name: true, phone: true } },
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

export const updateOrder = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { status, technicianId, price, notes, scheduledDate } = req.body;

        const updateData: any = {};
        if (status) updateData.status = status;
        if (technicianId !== undefined) updateData.technicianId = technicianId;
        if (price !== undefined) updateData.price = price;
        if (notes) updateData.notes = notes;
        if (scheduledDate) updateData.scheduledDate = new Date(scheduledDate);
        if (status === 'COMPLETED') updateData.completedDate = new Date();

        const order = await prisma.serviceOrder.update({
            where: { id },
            data: updateData,
            include: {
                user: { select: { id: true, name: true, email: true } },
                category: true,
                technician: { select: { id: true, name: true } }
            }
        });

        res.json({ message: 'Order updated', order });
    } catch (error) {
        console.error('Update order error:', error);
        res.status(500).json({ error: 'Failed to update order' });
    }
};

export const deleteOrder = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        await prisma.serviceOrder.delete({ where: { id } });

        res.json({ message: 'Order deleted' });
    } catch (error) {
        console.error('Delete order error:', error);
        res.status(500).json({ error: 'Failed to delete order' });
    }
};

// Technician Management
export const getTechnicians = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const technicians = await prisma.user.findMany({
            where: { role: 'TECHNICIAN' },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                avatar: true,
                createdAt: true,
                _count: {
                    select: {
                        assignedOrders: true
                    }
                }
            },
            orderBy: { name: 'asc' }
        });

        res.json({ technicians });
    } catch (error) {
        console.error('Get technicians error:', error);
        res.status(500).json({ error: 'Failed to get technicians' });
    }
};

// View as User
export const viewAsUser = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { userId } = req.params;

        const user = await prisma.user.findUnique({
            where: { id: userId },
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

        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        const [totalOrders, pendingOrders, completedOrders, orders] = await Promise.all([
            prisma.serviceOrder.count({ where: { userId } }),
            prisma.serviceOrder.count({ where: { userId, status: 'PENDING' } }),
            prisma.serviceOrder.count({ where: { userId, status: 'COMPLETED' } }),
            prisma.serviceOrder.findMany({
                where: { userId },
                include: {
                    category: true,
                    technician: { select: { id: true, name: true } }
                },
                orderBy: { createdAt: 'desc' },
                take: 10
            })
        ]);

        res.json({
            user,
            stats: {
                totalOrders,
                pendingOrders,
                completedOrders,
                inProgressOrders: totalOrders - pendingOrders - completedOrders
            },
            orders
        });
    } catch (error) {
        console.error('View as user error:', error);
        res.status(500).json({ error: 'Failed to get user data' });
    }
};
