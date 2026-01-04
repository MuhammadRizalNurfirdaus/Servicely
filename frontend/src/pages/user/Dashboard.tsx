import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    ClipboardList,
    Clock,
    CheckCircle,
    Plus,
    ArrowRight,
    Calendar,
    Star,
    Phone,
    Shield,
    Zap,
    Award,
    Wrench,
    Refrigerator,
    Tv,
    Laptop,
    Smartphone,
    Droplets,
    Lightbulb,
    Sofa,
    Settings
} from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { userAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

interface OrderStats {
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
    scheduledDate?: string;
    category: {
        name: string;
        icon?: string;
    };
    technician?: {
        name: string;
        avatar?: string;
        phone?: string;
    };
}

interface Category {
    id: string;
    name: string;
    description?: string;
    icon?: string;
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

const getCategoryIcon = (icon?: string) => {
    const iconMap: Record<string, React.ReactNode> = {
        'ac': <Wrench size={24} />,
        'refrigerator': <Refrigerator size={24} />,
        'washing': <Droplets size={24} />,
        'tv': <Tv size={24} />,
        'laptop': <Laptop size={24} />,
        'phone': <Smartphone size={24} />,
        'electrical': <Lightbulb size={24} />,
        'plumbing': <Droplets size={24} />,
        'furniture': <Sofa size={24} />,
        'other': <Settings size={24} />
    };
    return iconMap[icon || 'other'] || <Wrench size={24} />;
};

const Dashboard: React.FC = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState<OrderStats | null>(null);
    const [recentOrders, setRecentOrders] = useState<Order[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [dashboardRes, categoriesRes] = await Promise.all([
                    userAPI.getDashboard(),
                    userAPI.getCategories()
                ]);
                setStats(dashboardRes.data.stats);
                setRecentOrders(dashboardRes.data.recentOrders);
                setCategories(categoriesRes.data.categories);
            } catch (error) {
                console.error('Error fetching dashboard:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="main-layout">
                <Sidebar role="USER" />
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
            <Sidebar role="USER" />
            <main className="main-content">
                {/* Hero Section */}
                <div style={{
                    background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)',
                    padding: '2rem',
                    borderBottom: '1px solid var(--gray-700)'
                }}>
                    <div style={{ maxWidth: '800px' }}>
                        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                            Selamat Datang, {user?.name?.split(' ')[0]}! 👋
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                            Butuh bantuan service? Kami siap membantu perbaikan peralatan rumah dan elektronik Anda.
                        </p>
                        <Link to="/orders/new" className="btn btn-primary btn-lg" style={{ gap: '0.5rem' }}>
                            <Plus size={20} />
                            Pesan Jasa Sekarang
                        </Link>
                    </div>
                </div>

                <div className="page-body">
                    {/* Why Choose Us */}
                    <div style={{ marginBottom: '2.5rem' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>
                            Kenapa Pilih Servicely?
                        </h2>
                        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                            <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    margin: '0 auto 1rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: 'rgba(59, 130, 246, 0.15)',
                                    borderRadius: 'var(--radius-xl)',
                                    color: 'var(--primary-400)'
                                }}>
                                    <Zap size={28} />
                                </div>
                                <h3 style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Cepat & Responsif</h3>
                                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                    Teknisi datang dalam waktu singkat
                                </p>
                            </div>

                            <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    margin: '0 auto 1rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: 'rgba(16, 185, 129, 0.15)',
                                    borderRadius: 'var(--radius-xl)',
                                    color: 'var(--secondary-400)'
                                }}>
                                    <Shield size={28} />
                                </div>
                                <h3 style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Garansi Layanan</h3>
                                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                    Jaminan kualitas pengerjaan
                                </p>
                            </div>

                            <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    margin: '0 auto 1rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: 'rgba(245, 158, 11, 0.15)',
                                    borderRadius: 'var(--radius-xl)',
                                    color: 'var(--accent-400)'
                                }}>
                                    <Award size={28} />
                                </div>
                                <h3 style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Teknisi Berpengalaman</h3>
                                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                    Tim profesional dan tersertifikasi
                                </p>
                            </div>

                            <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    margin: '0 auto 1rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: 'rgba(139, 92, 246, 0.15)',
                                    borderRadius: 'var(--radius-xl)',
                                    color: '#a78bfa'
                                }}>
                                    <Phone size={28} />
                                </div>
                                <h3 style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Harga Transparan</h3>
                                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                    Tanpa biaya tersembunyi
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Service Categories */}
                    <div style={{ marginBottom: '2.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Layanan Kami</h2>
                        </div>
                        <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
                            {categories.slice(0, 8).map((category) => (
                                <Link
                                    key={category.id}
                                    to={`/orders/new?category=${category.id}`}
                                    className="card"
                                    style={{
                                        padding: '1.25rem',
                                        textAlign: 'center',
                                        textDecoration: 'none',
                                        color: 'inherit',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    <div style={{
                                        width: '48px',
                                        height: '48px',
                                        margin: '0 auto 0.75rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        background: 'var(--bg-tertiary)',
                                        borderRadius: 'var(--radius-lg)',
                                        color: 'var(--primary-400)'
                                    }}>
                                        {getCategoryIcon(category.icon)}
                                    </div>
                                    <h3 style={{ fontSize: '0.875rem', fontWeight: 500 }}>{category.name}</h3>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div style={{ marginBottom: '2.5rem' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>Ringkasan Pesanan</h2>
                        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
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
                    </div>

                    {/* Recent Orders */}
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Pesanan Terbaru</h2>
                            <Link to="/orders" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem' }}>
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
                                    <p className="empty-state-text">Anda belum memiliki pesanan. Pesan jasa service sekarang!</p>
                                    <Link to="/orders/new" className="btn btn-primary">
                                        <Plus size={18} />
                                        Pesan Jasa
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {recentOrders.map((order) => {
                                    const status = getStatusBadge(order.status);
                                    return (
                                        <div key={order.id} className="card">
                                            <div className="card-body">
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                                        <div style={{
                                                            width: '48px',
                                                            height: '48px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            background: 'var(--bg-tertiary)',
                                                            borderRadius: 'var(--radius-lg)',
                                                            color: 'var(--primary-400)',
                                                            flexShrink: 0
                                                        }}>
                                                            {getCategoryIcon(order.category.icon)}
                                                        </div>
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
                                                    </div>
                                                    <span className={`badge ${status.class}`}>{status.label}</span>
                                                </div>
                                                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                                                    {order.description.length > 100 ? order.description.substring(0, 100) + '...' : order.description}
                                                </p>
                                                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                        <Calendar size={14} />
                                                        {new Date(order.createdAt).toLocaleDateString('id-ID', {
                                                            day: 'numeric',
                                                            month: 'short',
                                                            year: 'numeric'
                                                        })}
                                                    </span>
                                                    {order.technician && (
                                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                            <Star size={14} fill="var(--accent-400)" color="var(--accent-400)" />
                                                            Teknisi: {order.technician.name}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* CTA Section */}
                    <div style={{
                        marginTop: '2.5rem',
                        padding: '2rem',
                        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
                        borderRadius: 'var(--radius-2xl)',
                        textAlign: 'center',
                        border: '1px solid var(--gray-700)'
                    }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                            Ada Masalah dengan Peralatan Anda?
                        </h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                            Jangan khawatir! Tim teknisi profesional kami siap membantu 24/7
                        </p>
                        <Link to="/orders/new" className="btn btn-primary btn-lg">
                            <Wrench size={20} />
                            Hubungi Teknisi Sekarang
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
