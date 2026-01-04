import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { adminAPI } from '../../services/api';

interface Category {
    id: string;
    name: string;
    description?: string;
    icon?: string;
    isActive: boolean;
    createdAt: string;
    _count: { orders: number };
}

const Categories: React.FC = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editCategory, setEditCategory] = useState<Category | null>(null);
    const [formData, setFormData] = useState({ name: '', description: '', icon: '' });

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const response = await adminAPI.getCategories();
            setCategories(response.data.categories);
        } catch (error) {
            console.error('Error fetching categories:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editCategory) {
                await adminAPI.updateCategory(editCategory.id, formData);
            } else {
                await adminAPI.createCategory(formData);
            }
            setShowModal(false);
            resetForm();
            fetchCategories();
        } catch (error) {
            console.error('Error saving category:', error);
        }
    };

    const handleEdit = (category: Category) => {
        setEditCategory(category);
        setFormData({ name: category.name, description: category.description || '', icon: category.icon || '' });
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Apakah Anda yakin ingin menghapus kategori ini?')) return;
        try {
            await adminAPI.deleteCategory(id);
            fetchCategories();
        } catch (error) {
            console.error('Error deleting category:', error);
        }
    };

    const toggleActive = async (category: Category) => {
        try {
            await adminAPI.updateCategory(category.id, { isActive: !category.isActive });
            fetchCategories();
        } catch (error) {
            console.error('Error toggling category:', error);
        }
    };

    const resetForm = () => {
        setFormData({ name: '', description: '', icon: '' });
        setEditCategory(null);
    };

    const iconOptions = [
        { value: 'ac', label: '❄️ AC' },
        { value: 'refrigerator', label: '🧊 Kulkas' },
        { value: 'washing', label: '🧺 Mesin Cuci' },
        { value: 'tv', label: '📺 TV' },
        { value: 'laptop', label: '💻 Laptop' },
        { value: 'phone', label: '📱 HP' },
        { value: 'plumbing', label: '🔧 Pipa/Ledeng' },
        { value: 'electrical', label: '⚡ Listrik' },
        { value: 'furniture', label: '🪑 Furniture' },
        { value: 'other', label: '🔨 Lainnya' }
    ];

    return (
        <div className="main-layout">
            <Sidebar role="ADMIN" />
            <main className="main-content">
                <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h1 className="page-title">Kategori Jasa</h1>
                        <p className="page-subtitle">Kelola kategori layanan service</p>
                    </div>
                    <button onClick={() => { resetForm(); setShowModal(true); }} className="btn btn-primary">
                        <Plus size={18} /> Tambah Kategori
                    </button>
                </div>

                <div className="page-body">
                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                            <div className="loading-spinner" />
                        </div>
                    ) : categories.length === 0 ? (
                        <div className="card">
                            <div className="empty-state">
                                <h3 className="empty-state-title">Belum Ada Kategori</h3>
                                <p className="empty-state-text">Tambahkan kategori jasa untuk memulai.</p>
                                <button onClick={() => { resetForm(); setShowModal(true); }} className="btn btn-primary">
                                    <Plus size={18} /> Tambah Kategori
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                            {categories.map((category) => (
                                <div key={category.id} className="card" style={{ opacity: category.isActive ? 1 : 0.6 }}>
                                    <div className="card-body">
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <div style={{
                                                    width: '48px',
                                                    height: '48px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    background: 'var(--bg-tertiary)',
                                                    borderRadius: 'var(--radius-lg)',
                                                    fontSize: '1.5rem'
                                                }}>
                                                    {iconOptions.find(i => i.value === category.icon)?.label.split(' ')[0] || '🔧'}
                                                </div>
                                                <div>
                                                    <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>{category.name}</h3>
                                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                        {category._count.orders} pesanan
                                                    </span>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => toggleActive(category)}
                                                className="btn btn-icon btn-secondary"
                                                title={category.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                                            >
                                                {category.isActive ? <ToggleRight size={20} color="var(--secondary-400)" /> : <ToggleLeft size={20} />}
                                            </button>
                                        </div>

                                        {category.description && (
                                            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                                                {category.description}
                                            </p>
                                        )}

                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button onClick={() => handleEdit(category)} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                                                <Edit2 size={14} /> Edit
                                            </button>
                                            <button onClick={() => handleDelete(category.id)} className="btn btn-danger btn-sm" style={{ flex: 1 }}>
                                                <Trash2 size={14} /> Hapus
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Modal */}
                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h3 className="modal-title">{editCategory ? 'Edit Kategori' : 'Tambah Kategori'}</h3>
                                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.5rem' }}>×</button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label className="form-label">Nama Kategori</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            placeholder="Contoh: Service AC"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Deskripsi</label>
                                        <textarea
                                            className="form-input form-textarea"
                                            placeholder="Deskripsi singkat kategori..."
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Icon</label>
                                        <select
                                            className="form-select"
                                            value={formData.icon}
                                            onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                                        >
                                            <option value="">Pilih icon</option>
                                            {iconOptions.map((opt) => (
                                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">Batal</button>
                                    <button type="submit" className="btn btn-primary">{editCategory ? 'Simpan' : 'Tambah'}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Categories;
