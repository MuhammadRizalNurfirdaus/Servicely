import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    ClipboardList,
    Users,
    FolderOpen,
    Settings,
    LogOut,
    Wrench,
    User,
    Shield
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
    role: 'ADMIN' | 'USER' | 'TECHNICIAN';
}

const Sidebar: React.FC<SidebarProps> = ({ role }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getNavItems = () => {
        switch (role) {
            case 'ADMIN':
                return [
                    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
                    { path: '/admin/users', icon: Users, label: 'Kelola User' },
                    { path: '/admin/categories', icon: FolderOpen, label: 'Kategori' },
                    { path: '/admin/orders', icon: ClipboardList, label: 'Pesanan' },
                ];
            case 'TECHNICIAN':
                return [
                    { path: '/technician', icon: LayoutDashboard, label: 'Dashboard' },
                    { path: '/technician/orders', icon: ClipboardList, label: 'Pesanan Saya' },
                ];
            default:
                return [
                    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
                    { path: '/orders', icon: ClipboardList, label: 'Pesanan Saya' },
                    { path: '/orders/new', icon: Wrench, label: 'Pesan Jasa' },
                ];
        }
    };

    const getRoleIcon = () => {
        switch (role) {
            case 'ADMIN':
                return <Shield size={20} />;
            case 'TECHNICIAN':
                return <Wrench size={20} />;
            default:
                return <User size={20} />;
        }
    };

    const getRoleLabel = () => {
        switch (role) {
            case 'ADMIN':
                return 'Administrator';
            case 'TECHNICIAN':
                return 'Teknisi';
            default:
                return 'Pengguna';
        }
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <Link to="/" className="sidebar-logo">
                    <Wrench size={28} />
                    Servicely
                </Link>
            </div>

            <nav className="sidebar-nav">
                {getNavItems().map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                    >
                        <item.icon size={20} />
                        {item.label}
                    </Link>
                ))}
            </nav>

            <div className="sidebar-footer">
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem',
                    marginBottom: '0.5rem',
                    background: 'var(--bg-tertiary)',
                    borderRadius: 'var(--radius-lg)'
                }}>
                    {user?.avatar ? (
                        <img src={user.avatar} alt={user.name} className="avatar" />
                    ) : (
                        <div className="avatar avatar-placeholder">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                            fontWeight: 500,
                            fontSize: '0.875rem',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                        }}>
                            {user?.name}
                        </div>
                        <div style={{
                            fontSize: '0.75rem',
                            color: 'var(--text-muted)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.25rem'
                        }}>
                            {getRoleIcon()}
                            {getRoleLabel()}
                        </div>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="nav-item"
                    style={{ width: '100%', border: 'none', background: 'transparent' }}
                >
                    <LogOut size={20} />
                    Keluar
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
