import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, User, Phone, PlayCircle, CheckCircle, X, Truck, Clock } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { technicianAPI } from '../../services/api';

interface Order {
    id: string;
    title: string;
    description: string;
    address: string;
    status: string;
    price?: number;
    notes?: string;
    createdAt: string;
    estimatedArrival?: string;
    category: { name: string };
    user: { id: string; name: string; phone?: string; email: string; address?: string };
}

const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { class: string; label: string }> = {
        PENDING: { class: 'badge-pending', label: 'Menunggu' },
        CONFIRMED: { class: 'badge-confirmed', label: 'Dikonfirmasi' },
        ON_THE_WAY: { class: 'badge-in-progress', label: 'Dalam Perjalanan' },
        IN_PROGRESS: { class: 'badge-in-progress', label: 'Dikerjakan' },
        COMPLETED: { class: 'badge-completed', label: 'Selesai' },
        CANCELLED: { class: 'badge-cancelled', label: 'Dibatalkan' }
    };
    return statusMap[status] || { class: 'badge-pending', label: status };
};

const Orders: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [formData, setFormData] = useState({ status: '', notes: '', price: '' });
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        fetchOrders();
    }, [filter]);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const response = await technicianAPI.getOrders({ status: filter || undefined });
            setOrders(response.data.orders);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = (order: Order) => {
        setSelectedOrder(order);
        setFormData({
            status: order.status,
            notes: order.notes || '',
            price: order.price?.toString() || ''
        });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedOrder) return;

        setUpdating(true);
        try {
            await technicianAPI.updateOrderStatus(selectedOrder.id, {
                status: formData.status,
                notes: formData.notes || undefined,
                price: formData.price ? parseFloat(formData.price) : undefined
            });
            setShowModal(false);
            fetchOrders();
        } catch (error: any) {
            alert(error.response?.data?.error || 'Gagal mengupdate status');
        } finally {
            setUpdating(false);
        }
    };

    const getNextStatusOptions = (currentStatus: string) => {
        const options: Record<string, { value: string; label: string; icon: React.ReactNode }[]> = {
            CONFIRMED: [
                { value: 'ON_THE_WAY', label: 'Berangkat ke Lokasi', icon: <Truck size={14} /> },
                { value: 'CANCELLED', label: 'Batalkan', icon: <X size={14} /> }
            ],
            ON_THE_WAY: [
                { value: 'IN_PROGRESS', label: 'Mulai Kerjakan', icon: <PlayCircle size={14} /> },
                { value: 'CANCELLED', label: 'Batalkan', icon: <X size={14} /> }
            ],
            IN_PROGRESS: [
                { value: 'COMPLETED', label: 'Selesai', icon: <CheckCircle size={14} /> },
                { value: 'CANCELLED', label: 'Batalkan', icon: <X size={14} /> }
            ]
        };
        return options[currentStatus] || [];
    };

    return (
        <div className="main-layout">
            <Sidebar role="TECHNICIAN" />
            <main className="main-content">
                <div className="page-header">
                    <h1 className="page-title">Pesanan Saya</h1>
                    <p className="page-subtitle">Daftar pesanan yang ditugaskan kepada Anda</p>
                </div>

                <div className="page-body">
                    {/* Filter */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <select className="form-select" style={{ maxWidth: '200px' }} value={filter} onChange={(e) => setFilter(e.target.value)}>
                            <option value="">Semua Status</option>
                            <option value="CONFIRMED">Dikonfirmasi</option>
                            <option value="ON_THE_WAY">Dalam Perjalanan</option>
                            <option value="IN_PROGRESS">Dikerjakan</option>
                            <option value="COMPLETED">Selesai</option>
                            <option value="CANCELLED">Dibatalkan</option>
                        </select>
                    </div>

                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                            <div className="loading-spinner" />
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="card">
                            <div className="empty-state">
                                <h3 className="empty-state-title">Tidak Ada Pesanan</h3>
                                <p className="empty-state-text">Belum ada pesanan dengan status ini.</p>
                            </div>
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {orders.map((order) => {
                                const status = getStatusBadge(order.status);
                                const nextActions = getNextStatusOptions(order.status);

                                return (
                                    <div key={order.id} className="card">
                                        <div className="card-body">
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                                <div>
                                                    <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.25rem' }}>{order.title}</h3>
                                                    <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)' }}>
                                                        {order.category.name}
                                                    </span>
                                                </div>
                                                <span className={`badge ${status.class}`}>{status.label}</span>
                                            </div>

                                            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{order.description}</p>

                                            {/* Customer Info */}
                                            <div style={{
                                                padding: '1rem',
                                                background: 'var(--bg-tertiary)',
                                                borderRadius: 'var(--radius-lg)',
                                                marginBottom: '1rem'
                                            }}>
                                                <h4 style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase' }}>
                                                    Info Pelanggan
                                                </h4>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                                    <User size={16} />
                                                    <span style={{ fontWeight: 500 }}>{order.user.name}</span>
                                                </div>
                                                {order.user.phone && (
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                                        <Phone size={16} />
                                                        <a href={`tel:${order.user.phone}`} style={{ color: 'var(--primary-400)' }}>{order.user.phone}</a>
                                                    </div>
                                                )}
                                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                                                    <MapPin size={16} style={{ marginTop: '2px' }} />
                                                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{order.address}</span>
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                    <Calendar size={14} />
                                                    {new Date(order.createdAt).toLocaleDateString('id-ID')}
                                                </span>
                                                {order.price && (
                                                    <span style={{ fontWeight: 600, color: 'var(--secondary-400)' }}>
                                                        Rp {order.price.toLocaleString('id-ID')}
                                                    </span>
                                                )}
                                            </div>

                                            {order.notes && (
                                                <div style={{ padding: '0.75rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                                                    <div style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--primary-400)', marginBottom: '0.25rem' }}>Catatan:</div>
                                                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{order.notes}</p>
                                                </div>
                                            )}

                                            {/* Action Buttons */}
                                            {nextActions.length > 0 && (
                                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                    {nextActions.map((action) => (
                                                        <button
                                                            key={action.value}
                                                            onClick={() => {
                                                                setSelectedOrder(order);
                                                                setFormData({ status: action.value, notes: order.notes || '', price: order.price?.toString() || '' });
                                                                setShowModal(true);
                                                            }}
                                                            className={`btn btn-sm ${action.value === 'CANCELLED' ? 'btn-danger' : action.value === 'COMPLETED' ? 'btn-success' : 'btn-primary'}`}
                                                        >
                                                            {action.icon} {action.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Update Status Modal */}
                {showModal && selectedOrder && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h3 className="modal-title">Update Status Pesanan</h3>
                                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.5rem' }}>×</button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="modal-body">
                                    <div style={{ padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)', marginBottom: '1.5rem' }}>
                                        <h4 style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{selectedOrder.title}</h4>
                                        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{selectedOrder.category.name}</p>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Status Baru</label>
                                        <select className="form-select" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} required>
                                            <option value="">Pilih status</option>
                                            {getNextStatusOptions(selectedOrder.status).map((opt) => (
                                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {(formData.status === 'COMPLETED' || formData.status === 'IN_PROGRESS') && (
                                        <div className="form-group">
                                            <label className="form-label">Harga (Rp)</label>
                                            <input type="number" className="form-input" placeholder="Masukkan harga jasa" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
                                        </div>
                                    )}

                                    <div className="form-group">
                                        <label className="form-label">Catatan</label>
                                        <textarea className="form-input form-textarea" placeholder="Catatan untuk pelanggan atau admin..." value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">Batal</button>
                                    <button type="submit" className="btn btn-primary" disabled={updating}>
                                        {updating ? 'Menyimpan...' : 'Update Status'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Orders;
