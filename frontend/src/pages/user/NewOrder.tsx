import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, FileText, ArrowLeft, Info, CreditCard, Truck, Wallet } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { userAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

interface Category {
    id: string;
    name: string;
    description?: string;
    icon?: string;
}

const NewOrder: React.FC = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        categoryId: '',
        title: '',
        description: '',
        address: '',
        paymentMethod: 'TRANSFER'
    });

    const navigate = useNavigate();
    const { user } = useAuth();

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await userAPI.getCategories();
                setCategories(response.data.categories);
            } catch (error) {
                console.error('Error fetching categories:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    // Pre-fill address from user
    useEffect(() => {
        if (user?.address) {
            setFormData(prev => ({ ...prev, address: user.address || '' }));
        }
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            const response = await userAPI.createOrder(formData);
            const orderId = response.data.order.id;
            // Redirect to success page with order data
            navigate('/orders/success', {
                state: {
                    orderId,
                    orderTitle: formData.title,
                    paymentMethod: formData.paymentMethod
                }
            });
        } catch (err: any) {
            setError(err.response?.data?.error || 'Gagal membuat pesanan. Silakan coba lagi.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="main-layout">
                <Sidebar role="USER" />
                <main className="main-content">
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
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
                <div className="page-header">
                    <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm" style={{ marginBottom: '1rem' }}>
                        <ArrowLeft size={16} /> Kembali
                    </button>
                    <h1 className="page-title">Pesan Jasa Baru</h1>
                    <p className="page-subtitle">Isi form di bawah untuk memesan jasa service</p>
                </div>

                <div className="page-body">
                    <div className="card" style={{ maxWidth: '600px' }}>
                        <div className="card-body">
                            {error && (
                                <div style={{
                                    padding: '0.75rem 1rem',
                                    background: 'rgba(239, 68, 68, 0.1)',
                                    border: '1px solid rgba(239, 68, 68, 0.3)',
                                    borderRadius: 'var(--radius-lg)',
                                    color: '#f87171',
                                    fontSize: '0.875rem',
                                    marginBottom: '1.5rem'
                                }}>
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label className="form-label">Kategori Jasa *</label>
                                    <select
                                        name="categoryId"
                                        className="form-select"
                                        value={formData.categoryId}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Pilih kategori jasa</option>
                                        {categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Judul Pesanan *</label>
                                    <div style={{ position: 'relative' }}>
                                        <FileText size={18} style={{
                                            position: 'absolute',
                                            left: '1rem',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            color: 'var(--text-muted)'
                                        }} />
                                        <input
                                            type="text"
                                            name="title"
                                            className="form-input"
                                            style={{ paddingLeft: '2.75rem' }}
                                            placeholder="Contoh: Service AC Ruang Tamu"
                                            value={formData.title}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Deskripsi Masalah *</label>
                                    <textarea
                                        name="description"
                                        className="form-input form-textarea"
                                        placeholder="Jelaskan detail masalah atau kerusakan yang dialami..."
                                        value={formData.description}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Alamat Lengkap *</label>
                                    <div style={{ position: 'relative' }}>
                                        <MapPin size={18} style={{
                                            position: 'absolute',
                                            left: '1rem',
                                            top: '1rem',
                                            color: 'var(--text-muted)'
                                        }} />
                                        <textarea
                                            name="address"
                                            className="form-input form-textarea"
                                            style={{ paddingLeft: '2.75rem', minHeight: '80px' }}
                                            placeholder="Alamat lengkap tempat service"
                                            value={formData.address}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Payment Method Selection */}
                                <div className="form-group">
                                    <label className="form-label">Metode Pembayaran *</label>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        {/* Transfer Option */}
                                        <div
                                            onClick={() => setFormData({ ...formData, paymentMethod: 'TRANSFER' })}
                                            style={{
                                                padding: '1rem',
                                                borderRadius: 'var(--radius-lg)',
                                                cursor: 'pointer',
                                                border: formData.paymentMethod === 'TRANSFER' ? '2px solid var(--primary-400)' : '2px solid transparent',
                                                background: formData.paymentMethod === 'TRANSFER' ? 'rgba(59, 130, 246, 0.15)' : 'var(--bg-tertiary)',
                                                transition: 'all 0.2s'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                                <Wallet size={24} style={{ color: formData.paymentMethod === 'TRANSFER' ? 'var(--primary-400)' : 'var(--text-muted)' }} />
                                                <span style={{ fontWeight: 600 }}>Transfer/DANA</span>
                                            </div>
                                            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>
                                                Bayar dulu, teknisi datang setelah konfirmasi
                                            </p>
                                        </div>

                                        {/* COD Option */}
                                        <div
                                            onClick={() => setFormData({ ...formData, paymentMethod: 'COD' })}
                                            style={{
                                                padding: '1rem',
                                                borderRadius: 'var(--radius-lg)',
                                                cursor: 'pointer',
                                                border: formData.paymentMethod === 'COD' ? '2px solid var(--secondary-400)' : '2px solid transparent',
                                                background: formData.paymentMethod === 'COD' ? 'rgba(16, 185, 129, 0.15)' : 'var(--bg-tertiary)',
                                                transition: 'all 0.2s'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                                <Truck size={24} style={{ color: formData.paymentMethod === 'COD' ? 'var(--secondary-400)' : 'var(--text-muted)' }} />
                                                <span style={{ fontWeight: 600 }}>Bayar di Tempat</span>
                                            </div>
                                            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>
                                                Bayar ke teknisi setelah service selesai
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Info Box */}
                                <div style={{
                                    padding: '1rem',
                                    background: formData.paymentMethod === 'TRANSFER' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                                    border: formData.paymentMethod === 'TRANSFER' ? '1px solid rgba(59, 130, 246, 0.2)' : '1px solid rgba(16, 185, 129, 0.2)',
                                    borderRadius: 'var(--radius-lg)',
                                    marginTop: '0.5rem'
                                }}>
                                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                                        <Info size={18} style={{ color: formData.paymentMethod === 'TRANSFER' ? 'var(--primary-400)' : 'var(--secondary-400)', flexShrink: 0, marginTop: '2px' }} />
                                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                            {formData.paymentMethod === 'TRANSFER' ? (
                                                <><strong>Transfer/DANA:</strong> Setelah pesanan dikirim, Anda akan menerima info rekening untuk pembayaran. Teknisi akan datang setelah pembayaran dikonfirmasi oleh admin.</>
                                            ) : (
                                                <><strong>Bayar di Tempat (COD):</strong> Teknisi akan datang ke lokasi Anda. Pembayaran dilakukan langsung ke teknisi setelah service selesai.</>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary btn-lg"
                                    style={{ width: '100%', marginTop: '1rem' }}
                                    disabled={submitting}
                                >
                                    {submitting ? 'Mengirim...' : 'Kirim Pesanan'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default NewOrder;
