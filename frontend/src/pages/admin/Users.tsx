import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit2, Trash2, Eye, User, Wrench, Shield } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { adminAPI } from '../../services/api';

interface UserData {
    id: string;
    email: string;
    name: string;
    phone?: string;
    role: string;
    avatar?: string;
    createdAt: string;
    _count: { orders: number; assignedOrders: number };
}

const Users: React.FC = () => {
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({ role: '', search: '' });
    const [showModal, setShowModal] = useState(false);
    const [editUser, setEditUser] = useState<UserData | null>(null);
    const [formData, setFormData] = useState({ email: '', password: '', name: '', phone: '', role: 'USER' });

    useEffect(() => {
        fetchUsers();
    }, [filter]);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await adminAPI.getUsers({
                role: filter.role || undefined,
                search: filter.search || undefined
            });
            setUsers(response.data.users);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editUser) {
                await adminAPI.updateUser(editUser.id, { name: formData.name, phone: formData.phone, role: formData.role });
            } else {
                await adminAPI.createUser(formData);
            }
            setShowModal(false);
            resetForm();
            fetchUsers();
        } catch (error) {
            console.error('Error saving user:', error);
        }
    };

    const handleEdit = (user: UserData) => {
        setEditUser(user);
        setFormData({ email: user.email, password: '', name: user.name, phone: user.phone || '', role: user.role });
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Apakah Anda yakin ingin menghapus pengguna ini?')) return;
        try {
            await adminAPI.deleteUser(id);
            fetchUsers();
        } catch (error) {
            console.error('Error deleting user:', error);
        }
    };

    const resetForm = () => {
        setFormData({ email: '', password: '', name: '', phone: '', role: 'USER' });
        setEditUser(null);
    };

    const getRoleIcon = (role: string) => {
        switch (role) {
            case 'ADMIN': return <Shield size={14} />;
            case 'TECHNICIAN': return <Wrench size={14} />;
            default: return <User size={14} />;
        }
    };

    const getRoleBadge = (role: string) => {
        const classes: Record<string, string> = {
            ADMIN: 'badge-in-progress',
            TECHNICIAN: 'badge-confirmed',
            USER: 'badge-pending'
        };
        const labels: Record<string, string> = {
            ADMIN: 'Admin',
            TECHNICIAN: 'Teknisi',
            USER: 'Pengguna'
        };
        return { class: classes[role] || 'badge-pending', label: labels[role] || role };
    };

    return (
        <div className="main-layout">
            <Sidebar role="ADMIN" />
            <main className="main-content">
                <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h1 className="page-title">Kelola Pengguna</h1>
                        <p className="page-subtitle">Manajemen user, teknisi, dan admin</p>
                    </div>
                    <button onClick={() => { resetForm(); setShowModal(true); }} className="btn btn-primary">
                        <Plus size={18} /> Tambah User
                    </button>
                </div>

                <div className="page-body">
                    {/* Filters */}
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
                            <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input
                                type="text"
                                className="form-input"
                                style={{ paddingLeft: '2.75rem' }}
                                placeholder="Cari nama atau email..."
                                value={filter.search}
                                onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                            />
                        </div>
                        <select className="form-select" style={{ maxWidth: '180px' }} value={filter.role} onChange={(e) => setFilter({ ...filter, role: e.target.value })}>
                            <option value="">Semua Role</option>
                            <option value="USER">Pengguna</option>
                            <option value="TECHNICIAN">Teknisi</option>
                            <option value="ADMIN">Admin</option>
                        </select>
                    </div>

                    {/* Table */}
                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                            <div className="loading-spinner" />
                        </div>
                    ) : (
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Pengguna</th>
                                        <th>Role</th>
                                        <th>Telepon</th>
                                        <th>Pesanan</th>
                                        <th>Terdaftar</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((user) => {
                                        const role = getRoleBadge(user.role);
                                        return (
                                            <tr key={user.id}>
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                        {user.avatar ? (
                                                            <img src={user.avatar} alt={user.name} className="avatar" />
                                                        ) : (
                                                            <div className="avatar avatar-placeholder">{user.name.charAt(0)}</div>
                                                        )}
                                                        <div>
                                                            <div style={{ fontWeight: 500 }}>{user.name}</div>
                                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className={`badge ${role.class}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                                        {getRoleIcon(user.role)} {role.label}
                                                    </span>
                                                </td>
                                                <td>{user.phone || '-'}</td>
                                                <td>
                                                    {user.role === 'TECHNICIAN' ? user._count.assignedOrders : user._count.orders}
                                                </td>
                                                <td>{new Date(user.createdAt).toLocaleDateString('id-ID')}</td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                        {user.role === 'USER' && (
                                                            <Link to={`/admin/view-as-user/${user.id}`} className="btn btn-icon btn-secondary" title="Lihat sebagai User">
                                                                <Eye size={16} />
                                                            </Link>
                                                        )}
                                                        <button onClick={() => handleEdit(user)} className="btn btn-icon btn-secondary" title="Edit">
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button onClick={() => handleDelete(user.id)} className="btn btn-icon btn-danger" title="Hapus">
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
                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h3 className="modal-title">{editUser ? 'Edit Pengguna' : 'Tambah Pengguna'}</h3>
                                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.5rem' }}>×</button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="modal-body">
                                    {!editUser && (
                                        <>
                                            <div className="form-group">
                                                <label className="form-label">Email</label>
                                                <input type="email" className="form-input" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Password</label>
                                                <input type="password" className="form-input" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
                                            </div>
                                        </>
                                    )}
                                    <div className="form-group">
                                        <label className="form-label">Nama</label>
                                        <input type="text" className="form-input" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Telepon</label>
                                        <input type="tel" className="form-input" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Role</label>
                                        <select className="form-select" value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                                            <option value="USER">Pengguna</option>
                                            <option value="TECHNICIAN">Teknisi</option>
                                            <option value="ADMIN">Admin</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">Batal</button>
                                    <button type="submit" className="btn btn-primary">{editUser ? 'Simpan' : 'Tambah'}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Users;
