import React, { useState, useEffect } from 'react';
import { Edit2, Trash2, Calendar, MapPin, User, Clock, Truck } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { adminAPI } from '../../services/api';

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
    user: { id: string; name: string; email: string; phone?: string };
    category: { id: string; name: string };
    technician?: { id: string; name: string; phone?: string };
}

interface Technician {
    id: string;
    name: string;
    phone?: string;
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
    const [technicians, setTechnicians] = useState<Technician[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [formData, setFormData] = useState({ status: '', technicianId: '', price: '', notes: '', estimatedArrival: '' });

    useEffect(() => {
        fetchData();
    }, [filter]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [ordersRes, techRes] = await Promise.all([
                adminAPI.getOrders({ status: filter || undefined }),
                adminAPI.getTechnicians()
            ]);
            setOrders(ordersRes.data.orders);
            setTechnicians(techRes.data.technicians);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (order: Order) => {
        setSelectedOrder(order);
        setFormData({
            status: order.status,
            technicianId: order.technician?.id || '',
            price: order.price?.toString() || '',
            notes: order.notes || '',
            estimatedArrival: order.estimatedArrival ? new Date(order.estimatedArrival).toISOString().slice(0, 16) : ''
        });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedOrder) return;
        try {
            await adminAPI.updateOrder(selectedOrder.id, {
                status: formData.status,
                technicianId: formData.technicianId || undefined,
                price: formData.price ? parseFloat(formData.price) : undefined,
                notes: formData.notes || undefined,
                estimatedArrival: formData.estimatedArrival || undefined
            });
            setShowModal(false);
            fetchData();
        } catch (error) {
            console.error('Error updating order:', error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Apakah Anda yakin ingin menghapus pesanan ini?')) return;
        try {
            await adminAPI.deleteOrder(id);
            fetchData();
        } catch (error) {
            console.error('Error deleting order:', error);
        }
    };

    return (
        <div className="main-layout">
            <Sidebar role="ADMIN" />
            <main className="main-content">
                <div className="page-header">
                    <h1 className="page-title">Kelola Pesanan</h1>
                    <p className="page-subtitle">Manajemen semua pesanan service</p>
                </div>

                <div className="page-body">
                    {/* Filter */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <select className="form-select" style={{ maxWidth: '200px' }} value={filter} onChange={(e) => setFilter(e.target.value)}>
                            <option value="">Semua Status</option>
                            <option value="PENDING">Menunggu</option>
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
                    ) : (
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Pesanan</th>
                                        <th>Pelanggan</th>
                                        <th>Teknisi</th>
                                        <th>Status</th>
                                        <th>Harga</th>
                                        <th>Tanggal</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map((order) => {
                                        const status = getStatusBadge(order.status);
                                        return (
                                            <tr key={order.id}>
                                                <td>
                                                    <div style={{ fontWeight: 500 }}>{order.title}</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{order.category.name}</div>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                        <User size={14} />
                                                        <div>
                                                            <div>{order.user.name}</div>
                                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{order.user.phone || order.user.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    {order.technician ? (
                                                        <div>
                                                            <div>{order.technician.name}</div>
                                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{order.technician.phone}</div>
                                                        </div>
                                                    ) : (
                                                        <span style={{ color: 'var(--text-muted)' }}>Belum ditugaskan</span>
                                                    )}
                                                </td>
                                                <td><span className={`badge ${status.class}`}>{status.label}</span></td>
                                                <td>
                                                    {order.price ? `Rp ${order.price.toLocaleString('id-ID')}` : '-'}
                                                </td>
                                                <td>
                                                    <div style={{ fontSize: '0.875rem' }}>
                                                        {new Date(order.createdAt).toLocaleDateString('id-ID')}
                                                    </div>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                        <button onClick={() => handleEdit(order)} className="btn btn-icon btn-secondary" title="Edit">
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button onClick={() => handleDelete(order.id)} className="btn btn-icon btn-danger" title="Hapus">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Modal */}
                {showModal && selectedOrder && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '550px' }}>
                            <div className="modal-header">
                                <h3 className="modal-title">Edit Pesanan</h3>
                                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.5rem' }}>×</button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="modal-body">
                                    {/* Order Info */}
                                    <div style={{ padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)', marginBottom: '1.5rem' }}>
                                        <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem' }}>{selectedOrder.title}</h4>
                                        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>{selectedOrder.description}</p>
                                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                <MapPin size={12} /> {selectedOrder.address}
                                            </span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                <Calendar size={12} /> {new Date(selectedOrder.createdAt).toLocaleDateString('id-ID')}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Status</label>
                                        <select className="form-select" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                                            <option value="PENDING">Menunggu</option>
                                            <option value="CONFIRMED">Dikonfirmasi (Sudah Bayar)</option>
                                            <option value="ON_THE_WAY">Dalam Perjalanan</option>
                                            <option value="IN_PROGRESS">Dikerjakan</option>
                                            <option value="COMPLETED">Selesai</option>
                                            <option value="CANCELLED">Dibatalkan</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Teknisi</label>
                                        <select className="form-select" value={formData.technicianId} onChange={(e) => setFormData({ ...formData, technicianId: e.target.value })}>
                                            <option value="">Pilih teknisi</option>
                                            {technicians.map((tech) => (
                                                <option key={tech.id} value={tech.id}>{tech.name} {tech.phone ? `(${tech.phone})` : ''}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Estimasi Tiba Teknisi</label>
                                        <div style={{ position: 'relative' }}>
                                            <Clock size={18} style={{
                                                position: 'absolute',
                                                left: '1rem',
                                                top: '50%',
                                                transform: 'translateY(-50%)',
                                                color: 'var(--text-muted)'
                                            }} />
                                            <input
                                                type="datetime-local"
                                                className="form-input"
                                                style={{ paddingLeft: '2.75rem' }}
                                                value={formData.estimatedArrival}
                                                onChange={(e) => setFormData({ ...formData, estimatedArrival: e.target.value })}
                                            />
                                        </div>
                                        <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Wajib diisi saat mengonfirmasi pesanan</small>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Harga (Rp)</label>
                                        <input type="number" className="form-input" placeholder="0" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Catatan</label>
                                        <textarea className="form-input form-textarea" placeholder="Catatan admin..." value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">Batal</button>
                                    <button type="submit" className="btn btn-primary">Simpan</button>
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
