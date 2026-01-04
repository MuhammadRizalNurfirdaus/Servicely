import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, CreditCard, Wallet, Truck, ArrowRight, Copy, Phone, Loader } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { userAPI } from '../../services/api';

const OrderSuccess: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const orderId = location.state?.orderId || '';
    const orderTitle = location.state?.orderTitle || 'Pesanan Anda';
    const paymentMethod = location.state?.paymentMethod || 'TRANSFER';

    const [paying, setPaying] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    const [error, setError] = useState('');

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        alert('Nomor berhasil disalin!');
    };

    const handleSimulatePayment = async () => {
        if (!orderId) {
            setError('Order ID tidak ditemukan');
            return;
        }

        setPaying(true);
        setError('');

        try {
            await userAPI.simulatePayment(orderId);
            setPaymentSuccess(true);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Gagal memproses pembayaran');
        } finally {
            setPaying(false);
        }
    };

    // Payment Success View
    if (paymentSuccess) {
        return (
            <div className="main-layout">
                <Sidebar role="USER" />
                <main className="main-content">
                    <div className="page-body" style={{ maxWidth: '700px', margin: '0 auto', paddingTop: '2rem' }}>
                        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                            <div style={{
                                width: '100px',
                                height: '100px',
                                margin: '0 auto 1.5rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: 'rgba(16, 185, 129, 0.2)',
                                borderRadius: '50%',
                                color: 'var(--secondary-400)',
                                animation: 'pulse 1.5s ease-in-out infinite'
                            }}>
                                <CheckCircle size={60} />
                            </div>
                            <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--secondary-400)' }}>
                                Pembayaran Berhasil! 🎉
                            </h1>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '1.5rem' }}>
                                Terima kasih! Pembayaran untuk pesanan "{orderTitle}" telah berhasil.
                            </p>
                        </div>

                        <div className="card" style={{ marginBottom: '1.5rem' }}>
                            <div className="card-body" style={{ textAlign: 'center' }}>
                                <div style={{
                                    padding: '1.25rem',
                                    background: 'rgba(16, 185, 129, 0.1)',
                                    borderRadius: 'var(--radius-lg)',
                                    marginBottom: '1.5rem'
                                }}>
                                    <p style={{ fontSize: '1rem', color: 'var(--text-primary)', margin: 0 }}>
                                        <strong>Status Pembayaran:</strong> <span style={{ color: 'var(--secondary-400)' }}>✓ LUNAS</span>
                                    </p>
                                </div>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                                    Pesanan Anda akan segera diproses oleh admin. Teknisi akan ditugaskan dan Anda akan mendapat informasi estimasi kedatangan.
                                </p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                            <Link to="/orders" className="btn btn-primary btn-lg" style={{ gap: '0.5rem' }}>
                                Lihat Pesanan Saya <ArrowRight size={18} />
                            </Link>
                            <Link to="/dashboard" className="btn btn-secondary btn-lg">
                                Kembali ke Dashboard
                            </Link>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="main-layout">
            <Sidebar role="USER" />
            <main className="main-content">
                <div className="page-body" style={{ maxWidth: '700px', margin: '0 auto', paddingTop: '2rem' }}>
                    {/* Success Header */}
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <div style={{
                            width: '80px',
                            height: '80px',
                            margin: '0 auto 1.5rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'rgba(16, 185, 129, 0.15)',
                            borderRadius: '50%',
                            color: 'var(--secondary-400)'
                        }}>
                            <CheckCircle size={48} />
                        </div>
                        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                            Terima Kasih Atas Pesanan Anda! 🎉
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
                            Pesanan "{orderTitle}" berhasil dibuat
                        </p>
                        <div style={{
                            marginTop: '1rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.5rem 1rem',
                            borderRadius: 'var(--radius-lg)',
                            background: paymentMethod === 'TRANSFER' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                            color: paymentMethod === 'TRANSFER' ? 'var(--primary-400)' : 'var(--secondary-400)'
                        }}>
                            {paymentMethod === 'TRANSFER' ? <Wallet size={18} /> : <Truck size={18} />}
                            <span style={{ fontWeight: 600 }}>
                                {paymentMethod === 'TRANSFER' ? 'Pembayaran: Transfer/DANA' : 'Pembayaran: COD (Bayar di Tempat)'}
                            </span>
                        </div>
                    </div>

                    {error && (
                        <div style={{
                            padding: '1rem',
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: 'var(--radius-lg)',
                            color: 'var(--danger)',
                            marginBottom: '1rem',
                            textAlign: 'center'
                        }}>
                            {error}
                        </div>
                    )}

                    {/* Payment Section - Only for TRANSFER */}
                    {paymentMethod === 'TRANSFER' && (
                        <div className="card" style={{ marginBottom: '1.5rem' }}>
                            <div className="card-body">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                                    <CreditCard size={24} style={{ color: 'var(--primary-400)' }} />
                                    <h2 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Lakukan Pembayaran</h2>
                                </div>

                                {/* Simulated Payment Button */}
                                <div style={{
                                    padding: '1.5rem',
                                    background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(168, 85, 247, 0.15))',
                                    border: '2px solid rgba(59, 130, 246, 0.3)',
                                    borderRadius: 'var(--radius-lg)',
                                    marginBottom: '1.5rem',
                                    textAlign: 'center'
                                }}>
                                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>
                                        Klik tombol di bawah untuk melakukan pembayaran simulasi (langsung berhasil tanpa validasi)
                                    </p>
                                    <button
                                        onClick={handleSimulatePayment}
                                        disabled={paying}
                                        className="btn btn-primary btn-lg"
                                        style={{
                                            gap: '0.5rem',
                                            minWidth: '200px',
                                            background: 'linear-gradient(135deg, var(--primary-500), var(--accent-500))'
                                        }}
                                    >
                                        {paying ? (
                                            <>
                                                <Loader size={18} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
                                                Memproses...
                                            </>
                                        ) : (
                                            <>
                                                <CreditCard size={18} />
                                                Bayar Sekarang (Simulasi)
                                            </>
                                        )}
                                    </button>
                                </div>

                                <div style={{
                                    borderTop: '1px solid var(--gray-700)',
                                    paddingTop: '1.5rem',
                                    marginTop: '0.5rem'
                                }}>
                                    <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.875rem' }}>
                                        Atau transfer manual ke rekening berikut:
                                    </p>

                                    {/* Payment Methods */}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                        {/* DANA */}
                                        <div style={{
                                            padding: '0.75rem',
                                            background: 'rgba(0, 169, 224, 0.1)',
                                            border: '1px solid rgba(0, 169, 224, 0.2)',
                                            borderRadius: 'var(--radius-md)'
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <Wallet size={18} style={{ color: '#00a9e0' }} />
                                                    <div>
                                                        <span style={{ fontSize: '0.75rem', color: '#00a9e0' }}>DANA </span>
                                                        <span style={{ fontWeight: 600 }}>083101461069</span>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => copyToClipboard('083101461069')}
                                                    className="btn btn-secondary btn-sm"
                                                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                                                >
                                                    <Copy size={12} />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Bank BCA */}
                                        <div style={{
                                            padding: '0.75rem',
                                            background: 'rgba(59, 130, 246, 0.1)',
                                            border: '1px solid rgba(59, 130, 246, 0.2)',
                                            borderRadius: 'var(--radius-md)'
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <CreditCard size={18} style={{ color: 'var(--primary-400)' }} />
                                                    <div>
                                                        <span style={{ fontSize: '0.75rem', color: 'var(--primary-400)' }}>BCA </span>
                                                        <span style={{ fontWeight: 600 }}>1234567890</span>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => copyToClipboard('1234567890')}
                                                    className="btn btn-secondary btn-sm"
                                                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                                                >
                                                    <Copy size={12} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* COD Info */}
                    {paymentMethod === 'COD' && (
                        <div className="card" style={{ marginBottom: '1.5rem' }}>
                            <div className="card-body">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                                    <Truck size={24} style={{ color: 'var(--secondary-400)' }} />
                                    <h2 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Bayar di Tempat (COD)</h2>
                                </div>

                                <div style={{
                                    padding: '1rem',
                                    background: 'rgba(16, 185, 129, 0.1)',
                                    border: '1px solid rgba(16, 185, 129, 0.2)',
                                    borderRadius: 'var(--radius-lg)',
                                    marginBottom: '1rem'
                                }}>
                                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
                                        Anda memilih pembayaran <strong>COD (Cash on Delivery)</strong>.
                                        Admin akan mengkonfirmasi pesanan dan menugaskan teknisi.
                                        Teknisi akan datang ke lokasi Anda, dan pembayaran dilakukan <strong>setelah service selesai</strong>.
                                    </p>
                                </div>

                                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                                    Jika ada pertanyaan, hubungi admin via WhatsApp:
                                </p>
                                <a
                                    href="https://wa.me/6283101461069?text=Halo,%20saya%20ingin%20bertanya%20tentang%20pesanan%20COD%20saya"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-success"
                                    style={{ gap: '0.5rem' }}
                                >
                                    <Phone size={18} /> Chat via WhatsApp
                                </a>
                            </div>
                        </div>
                    )}

                    {/* What's Next */}
                    <div style={{
                        padding: '1.25rem',
                        background: 'var(--bg-tertiary)',
                        borderRadius: 'var(--radius-lg)',
                        marginBottom: '1.5rem'
                    }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Langkah Selanjutnya:</h3>
                        {paymentMethod === 'TRANSFER' ? (
                            <ol style={{ paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                <li style={{ marginBottom: '0.5rem' }}>Klik "Bayar Sekarang" atau transfer manual</li>
                                <li style={{ marginBottom: '0.5rem' }}>Pembayaran langsung terkonfirmasi (simulasi)</li>
                                <li style={{ marginBottom: '0.5rem' }}>Admin akan menugaskan teknisi</li>
                                <li style={{ marginBottom: '0.5rem' }}>Teknisi akan berangkat ke lokasi Anda</li>
                                <li>Service selesai!</li>
                            </ol>
                        ) : (
                            <ol style={{ paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                <li style={{ marginBottom: '0.5rem' }}>Admin akan mengkonfirmasi pesanan Anda</li>
                                <li style={{ marginBottom: '0.5rem' }}>Teknisi akan ditugaskan dan berangkat ke lokasi</li>
                                <li style={{ marginBottom: '0.5rem' }}>Teknisi melakukan service di lokasi Anda</li>
                                <li style={{ marginBottom: '0.5rem' }}>Bayar ke teknisi setelah service selesai</li>
                                <li>Pesanan selesai!</li>
                            </ol>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <Link to="/orders" className="btn btn-secondary btn-lg" style={{ gap: '0.5rem' }}>
                            Lihat Pesanan Saya <ArrowRight size={18} />
                        </Link>
                        <Link to="/dashboard" className="btn btn-secondary btn-lg">
                            Kembali ke Dashboard
                        </Link>
                    </div>
                </div>
            </main>

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                @keyframes pulse {
                    0%, 100% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.05); opacity: 0.9; }
                }
            `}</style>
        </div>
    );
};

export default OrderSuccess;
