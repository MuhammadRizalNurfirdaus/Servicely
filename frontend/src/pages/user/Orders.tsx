import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Star } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { userAPI } from '../../services/api';

interface Order {
    id: string;
    title: string;
    description: string;
    address: string;
    status: string;
    paymentMethod?: string;
    price?: number;
    createdAt: string;
    estimatedArrival?: string;
    completedDate?: string;
    category: { name: string };
    technician?: { id: string; name: string; phone?: string; avatar?: string };
    review?: { rating: number; comment?: string };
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
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });

    useEffect(() => {
        fetchOrders();
    }, [filter]);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const response = await userAPI.getOrders({ status: filter || undefined });
            setOrders(response.data.orders);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };


    const handleReview = (order: Order) => {
        setSelectedOrder(order);
        setShowReviewModal(true);
    };

    const submitReview = async () => {
        if (!selectedOrder) return;
        try {
            await userAPI.createReview(selectedOrder.id, reviewData);
            setShowReviewModal(false);
            setReviewData({ rating: 5, comment: '' });
            fetchOrders();
        } catch (error) {
            console.error('Error submitting review:', error);
        }
    };

    return (
        <div className="main-layout">
            <Sidebar role="USER" />
            <main className="main-content">
                <div className="page-header">
                    <h1 className="page-title">Pesanan Saya</h1>
                    <p className="page-subtitle">Daftar semua pesanan jasa Anda</p>
                </div>

                <div className="page-body">
                    {/* Filter */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <select className="form-select" style={{ maxWidth: '200px' }} value={filter} onChange={(e) => setFilter(e.target.value)}>
                            <option value="">Semua Status</option>
                            <option value="PENDING">Menunggu</option>
                            <option value="CONFIRMED">Dikonfirmasi</option>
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

                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                    <MapPin size={14} />
                                                    {order.address}
                                                </span>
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

                                            {order.technician && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                                                    {order.technician.avatar ? (
                                                        <img src={order.technician.avatar} alt={order.technician.name} className="avatar" />
                                                    ) : (
                                                        <div className="avatar avatar-placeholder">{order.technician.name.charAt(0)}</div>
                                                    )}
                                                    <div>
                                                        <div style={{ fontWeight: 500 }}>{order.technician.name}</div>
                                                        {order.technician.phone && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{order.technician.phone}</div>}
                                                    </div>
                                                </div>
                                            )}

                                            {order.review && (
                                                <div style={{ padding: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                                                    <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '0.25rem' }}>
                                                        {[...Array(5)].map((_, i) => (
                                                            <Star key={i} size={14} fill={i < order.review!.rating ? 'var(--accent-400)' : 'none'} color={i < order.review!.rating ? 'var(--accent-400)' : 'var(--gray-600)'} />
                                                        ))}
                                                    </div>
                                                    {order.review.comment && <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{order.review.comment}</p>}
                                                </div>
                                            )}

                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                {order.status === 'COMPLETED' && !order.review && (
                                                    <button onClick={() => handleReview(order)} className="btn btn-primary btn-sm">
                                                        <Star size={14} /> Beri Review
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Review Modal */}
                {showReviewModal && (
                    <div className="modal-overlay" onClick={() => setShowReviewModal(false)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h3 className="modal-title">Beri Review</h3>
                                <button onClick={() => setShowReviewModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.5rem' }}>×</button>
                            </div>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Rating</label>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button key={star} onClick={() => setReviewData({ ...reviewData, rating: star })} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                                <Star size={28} fill={star <= reviewData.rating ? 'var(--accent-400)' : 'none'} color={star <= reviewData.rating ? 'var(--accent-400)' : 'var(--gray-500)'} />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Komentar (opsional)</label>
                                    <textarea className="form-input form-textarea" placeholder="Tulis pengalaman Anda..." value={reviewData.comment} onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })} />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button onClick={() => setShowReviewModal(false)} className="btn btn-secondary">Batal</button>
                                <button onClick={submitReview} className="btn btn-primary">Kirim Review</button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Orders;
