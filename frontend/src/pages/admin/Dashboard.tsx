import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Users,
    Wrench,
    ClipboardList,
    DollarSign,
    Clock,
    CheckCircle,
    ArrowRight,
    Eye
} from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { adminAPI } from '../../services/api';

interface DashboardStats {
    totalUsers: number;
    totalTechnicians: number;
    totalOrders: number;
    totalRevenue: number;
    pendingOrders: number;
    completedOrders: number;
}

interface RecentOrder {
    id: string;
    title: string;
    status: string;
    createdAt: string;
    user: { id: string; name: string; email: string };
    category: { name: string };
    technician?: { id: string; name: string };
}

interface RecentUser {
    id: string;
    name: string;
    email: string;
    createdAt: string;
}

const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { class: string; label: string }> = {
        PENDING: { class: 'badge-pending', label: 'Menunggu' },
        CONFIRMED: { class: 'badge-confirmed', label: 'Dikonfirmasi' },
        IN_PROGRESS: { class: 'badge-in-progress', label: 'Dikerjakan' },
        COMPLETED: { class: 'badge-completed', label: 'Selesai' },
        CANCELLED: { class: 'badge-cancelled', label: 'Dibatalkan' }
    };
    return statusMap[status] || { class: 'badge-pending', label: status };
};

const Dashboard: React.FC = () => {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
    const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await adminAPI.getDashboard();
                setStats(response.data.stats);
                setRecentOrders(response.data.recentOrders);
                setRecentUsers(response.data.recentUsers);
            } catch (error) {
                console.error('Error fetching dashboard:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) {
        return (
            <div className="main-layout">
                <Sidebar role="ADMIN" />
                <main className="main-content">
                    <div className="loading-overlay" style={{ position: 'relative', minHeight: '100vh' }}>
                        <div className="loading-spinner" />
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="main-layout">
            <Sidebar role="ADMIN" />
            <main className="main-content">
                <div className="page-header">
                    <h1 className="page-title">Dashboard Admin</h1>
                    <p className="page-subtitle">Ringkasan sistem dan aktivitas terbaru</p>
                </div>

                <div className="page-body">
                    {/* Stats Cards */}
                    <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.15)', color: 'var(--primary-400)' }}>
                                <Users size={24} />
                            </div>
                            <div className="stat-value" style={{ color: 'var(--primary-400)' }}>{stats?.totalUsers || 0}</div>
                            <div className="stat-label">Total Pengguna</div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'rgba(139, 92, 246, 0.15)', color: '#a78bfa' }}>
                                <Wrench size={24} />
                            </div>
                            <div className="stat-value" style={{ color: '#a78bfa' }}>{stats?.totalTechnicians || 0}</div>
                            <div className="stat-label">Total Teknisi</div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--secondary-400)' }}>
                                <ClipboardList size={24} />
                            </div>
                            <div className="stat-value" style={{ color: 'var(--secondary-400)' }}>{stats?.totalOrders || 0}</div>
                            <div className="stat-label">Total Pesanan</div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent-400)' }}>
                                <DollarSign size={24} />
                            </div>
                            <div className="stat-value" style={{ color: 'var(--accent-400)', fontSize: '1.5rem' }}>
                                Rp {(stats?.totalRevenue || 0).toLocaleString('id-ID')}
                            </div>
                            <div className="stat-label">Total Pendapatan</div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent-400)' }}>
                                <Clock size={24} />
                            </div>
                            <div className="stat-value" style={{ color: 'var(--accent-400)' }}>{stats?.pendingOrders || 0}</div>
                            <div className="stat-label">Pesanan Menunggu</div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--secondary-400)' }}>
                                <CheckCircle size={24} />
                            </div>
                            <div className="stat-value" style={{ color: 'var(--secondary-400)' }}>{stats?.completedOrders || 0}</div>
                            <div className="stat-label">Pesanan Selesai</div>
                        </div>
                    </div>

                    {/* Recent Orders & Users */}
                    <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', marginTop: '2rem' }}>
                        {/* Recent Orders */}
                        <div className="card">
                            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h3 style={{ fontWeight: 600 }}>Pesanan Terbaru</h3>
                                <Link to="/admin/orders" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem' }}>
                                    Lihat Semua <ArrowRight size={14} />
                                </Link>
                            </div>
                            <div className="card-body" style={{ padding: 0 }}>
                                <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                                    <table className="table">
                                        <thead>
                                            <tr>
                                                <th>Pesanan</th>
                                                <th>User</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {recentOrders.slice(0, 5).map((order) => {
                                                const status = getStatusBadge(order.status);
                                                return (
                                                    <tr key={order.id}>
                                                        <td>
                                                            <div style={{ fontWeight: 500 }}>{order.title}</div>
                                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{order.category.name}</div>
                                                        </td>
                                                        <td>
                                                            <div>{order.user.name}</div>
                                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{order.user.email}</div>
                                                        </td>
                                                        <td>
                                                            <span className={`badge ${status.class}`}>{status.label}</span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Recent Users */}
                        <div className="card">
                            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h3 style={{ fontWeight: 600 }}>Pengguna Baru</h3>
                                <Link to="/admin/users" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem' }}>
                                    Lihat Semua <ArrowRight size={14} />
                                </Link>
                            </div>
                            <div className="card-body" style={{ padding: 0 }}>
                                <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                                    <table className="table">
                                        <thead>
                                            <tr>
                                                <th>Nama</th>
                                                <th>Terdaftar</th>
                                                <th>Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {recentUsers.map((user) => (
                                                <tr key={user.id}>
                                                    <td>
                                                        <div style={{ fontWeight: 500 }}>{user.name}</div>
                                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</div>
                                                    </td>
                                                    <td style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                                        {new Date(user.createdAt).toLocaleDateString('id-ID')}
                                                    </td>
                                                    <td>
                                                        <Link to={`/admin/view-as-user/${user.id}`} className="btn btn-secondary btn-sm">
                                                            <Eye size={14} /> Lihat
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
