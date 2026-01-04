import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    ClipboardList,
    Clock,
    PlayCircle,
    CheckCircle,
    ArrowRight,
    Calendar,
    MapPin,
    User
} from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { technicianAPI } from '../../services/api';

interface Stats {
    totalAssigned: number;
    pendingOrders: number;
    inProgressOrders: number;
    completedOrders: number;
}

interface Order {
    id: string;
    title: string;
    description: string;
    address: string;
    status: string;
    createdAt: string;
    scheduledDate?: string;
    category: { name: string };
    user: { id: string; name: string; phone?: string; address?: string };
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
    const [stats, setStats] = useState<Stats | null>(null);
    const [recentOrders, setRecentOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await technicianAPI.getDashboard();
                setStats(response.data.stats);
                setRecentOrders(response.data.recentOrders);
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
                <Sidebar role="TECHNICIAN" />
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
            <Sidebar role="TECHNICIAN" />
            <main className="main-content">
                <div className="page-header">
                    <h1 className="page-title">Dashboard Teknisi</h1>
                    <p className="page-subtitle">Ringkasan pesanan yang ditugaskan kepada Anda</p>
                </div>

                <div className="page-body">
                    {/* Stats Cards */}
                    <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.15)', color: 'var(--primary-400)' }}>
                                <ClipboardList size={24} />
                            </div>
                            <div className="stat-value" style={{ color: 'var(--primary-400)' }}>{stats?.totalAssigned || 0}</div>
                            <div className="stat-label">Total Ditugaskan</div>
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
                                <PlayCircle size={24} />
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

                    {/* Recent Orders */}
                    <div style={{ marginTop: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Pesanan Terbaru</h2>
                            <Link to="/technician/orders" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem' }}>
                                Lihat Semua <ArrowRight size={16} />
                            </Link>
                        </div>

                        {recentOrders.length === 0 ? (
                            <div className="card">
                                <div className="empty-state">
                                    <div className="empty-state-icon">
                                        <ClipboardList size={32} />
                                    </div>
                                    <h3 className="empty-state-title">Belum Ada Pesanan</h3>
                                    <p className="empty-state-text">Anda belum ditugaskan ke pesanan manapun. Tunggu admin menugaskan pesanan kepada Anda.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {recentOrders.slice(0, 5).map((order) => {
                                    const status = getStatusBadge(order.status);
                                    return (
                                        <div key={order.id} className="card">
                                            <div className="card-body">
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                                                    <div>
                                                        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem' }}>{order.title}</h3>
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
                                                    {order.description.substring(0, 100)}...
                                                </p>

                                                {/* Customer Info */}
                                                <div style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '0.75rem',
                                                    padding: '0.75rem',
                                                    background: 'var(--bg-tertiary)',
                                                    borderRadius: 'var(--radius-md)',
                                                    marginBottom: '0.75rem'
                                                }}>
                                                    <User size={16} />
                                                    <div>
                                                        <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{order.user.name}</div>
                                                        {order.user.phone && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{order.user.phone}</div>}
                                                    </div>
                                                </div>

                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                        <MapPin size={14} />
                                                        {order.address}
                                                    </span>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                        <Calendar size={14} />
                                                        {new Date(order.createdAt).toLocaleDateString('id-ID')}
                                                    </span>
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

export default Dashboard;
