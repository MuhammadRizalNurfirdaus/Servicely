import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, ClipboardList, Clock, CheckCircle, Calendar, MapPin } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { adminAPI } from '../../services/api';

interface UserData {
    id: string;
    email: string;
    name: string;
    phone?: string;
    address?: string;
    role: string;
    avatar?: string;
}

interface Stats {
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    inProgressOrders: number;
}

interface Order {
    id: string;
    title: string;
    description: string;
    status: string;
    createdAt: string;
    category: { name: string };
    technician?: { id: string; name: string };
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

const ViewAsUser: React.FC = () => {
    const { userId } = useParams<{ userId: string }>();
    const navigate = useNavigate();
    const [user, setUser] = useState<UserData | null>(null);
    const [stats, setStats] = useState<Stats | null>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (userId) {
            fetchUserData();
        }
    }, [userId]);

    const fetchUserData = async () => {
        try {
            const response = await adminAPI.viewAsUser(userId!);
            setUser(response.data.user);
            setStats(response.data.stats);
            setOrders(response.data.orders);
        } catch (error) {
            console.error('Error fetching user data:', error);
        } finally {
            setLoading(false);
        }
    };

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

    if (!user) {
        return (
            <div className="main-layout">
                <Sidebar role="ADMIN" />
                <main className="main-content">
                    <div className="page-body">
                        <div className="card">
                            <div className="empty-state">
                                <h3 className="empty-state-title">Pengguna tidak ditemukan</h3>
                                <button onClick={() => navigate('/admin/users')} className="btn btn-primary">
                                    Kembali ke Daftar User
                                </button>
                            </div>
                        </div>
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
                    <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm" style={{ marginBottom: '1rem' }}>
                        <ArrowLeft size={16} /> Kembali
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <span style={{
                            padding: '0.25rem 0.75rem',
                            background: 'rgba(139, 92, 246, 0.15)',
                            color: '#a78bfa',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.75rem',
                            fontWeight: 500
                        }}>
                            👁️ Mode View as User
                        </span>
                    </div>
                    <h1 className="page-title">Dashboard {user.name}</h1>
                    <p className="page-subtitle">Melihat tampilan dashboard sebagai user ini</p>
                </div>

                <div className="page-body">
                    {/* User Info Card */}
                    <div className="card" style={{ marginBottom: '2rem' }}>
                        <div className="card-body">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                {user.avatar ? (
                                    <img src={user.avatar} alt={user.name} className="avatar avatar-lg" />
                                ) : (
                                    <div className="avatar avatar-lg avatar-placeholder" style={{ width: '64px', height: '64px', fontSize: '1.5rem' }}>
                                        {user.name.charAt(0)}
                                    </div>
                                )}
                                <div>
                                    <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.25rem' }}>{user.name}</h2>
                                    <p style={{ color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>{user.email}</p>
                                    {user.phone && <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>📱 {user.phone}</p>}
                                    {user.address && <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>📍 {user.address}</p>}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginBottom: '2rem' }}>
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.15)', color: 'var(--primary-400)' }}>
                                <ClipboardList size={24} />
                            </div>
                            <div className="stat-value" style={{ color: 'var(--primary-400)' }}>{stats?.totalOrders || 0}</div>
                            <div className="stat-label">Total Pesanan</div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent-400)' }}>
                                <Clock size={24} />
                            </div>
                            <div className="stat-value" style={{ color: 'var(--accent-400)' }}>{stats?.pendingOrders || 0}</div>
                            <div className="stat-label">Menunggu</div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'rgba(139, 92, 246, 0.15)', color: '#a78bfa' }}>
                                <Clock size={24} />
                            </div>
                            <div className="stat-value" style={{ color: '#a78bfa' }}>{stats?.inProgressOrders || 0}</div>
                            <div className="stat-label">Dikerjakan</div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--secondary-400)' }}>
                                <CheckCircle size={24} />
                            </div>
                            <div className="stat-value" style={{ color: 'var(--secondary-400)' }}>{stats?.completedOrders || 0}</div>
                            <div className="stat-label">Selesai</div>
                        </div>
                    </div>

                    {/* Orders */}
                    <div>
                        <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Pesanan Pengguna</h3>

                        {orders.length === 0 ? (
                            <div className="card">
                                <div className="empty-state">
                                    <h3 className="empty-state-title">Belum Ada Pesanan</h3>
                                    <p className="empty-state-text">Pengguna ini belum memiliki pesanan.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {orders.map((order) => {
                                    const status = getStatusBadge(order.status);
                                    return (
                                        <div key={order.id} className="card">
                                            <div className="card-body">
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                                                    <div>
                                                        <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem' }}>{order.title}</h4>
                                                        <span style={{
                                                            fontSize: '0.75rem',
                                                            padding: '0.25rem 0.5rem',
                                                            background: 'var(--bg-tertiary)',
                                                            borderRadius: 'var(--radius-sm)',
                                                            color: 'var(--text-secondary)'
                                                        }}>
                                                            {order.category.name}
                                                        </span>
                                                    </div>
                                                    <span className={`badge ${status.class}`}>{status.label}</span>
                                                </div>
                                                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                                                    {order.description}
                                                </p>
                                                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                        <Calendar size={14} />
                                                        {new Date(order.createdAt).toLocaleDateString('id-ID')}
                                                    </span>
                                                    {order.technician && (
                                                        <span>Teknisi: {order.technician.name}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ViewAsUser;
