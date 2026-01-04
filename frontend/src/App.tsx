import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// User Pages
import UserDashboard from './pages/user/Dashboard';
import UserOrders from './pages/user/Orders';
import NewOrder from './pages/user/NewOrder';
import OrderSuccess from './pages/user/OrderSuccess';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminCategories from './pages/admin/Categories';
import AdminOrders from './pages/admin/Orders';
import ViewAsUser from './pages/admin/ViewAsUser';

// Technician Pages
import TechnicianDashboard from './pages/technician/Dashboard';
import TechnicianOrders from './pages/technician/Orders';

// Protected Route Component
const ProtectedRoute: React.FC<{
    children: React.ReactNode;
    allowedRoles?: string[];
}> = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="loading-overlay">
                <div className="loading-spinner" />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Redirect to appropriate dashboard
        switch (user.role) {
            case 'ADMIN':
                return <Navigate to="/admin" replace />;
            case 'TECHNICIAN':
                return <Navigate to="/technician" replace />;
            default:
                return <Navigate to="/dashboard" replace />;
        }
    }

    return <>{children}</>;
};

// Redirect based on role
const RoleBasedRedirect: React.FC = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="loading-overlay">
                <div className="loading-spinner" />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    switch (user.role) {
        case 'ADMIN':
            return <Navigate to="/admin" replace />;
        case 'TECHNICIAN':
            return <Navigate to="/technician" replace />;
        default:
            return <Navigate to="/dashboard" replace />;
    }
};

const App: React.FC = () => {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {/* Public Routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Root redirect */}
                    <Route path="/" element={<RoleBasedRedirect />} />

                    {/* User Routes */}
                    <Route path="/dashboard" element={
                        <ProtectedRoute allowedRoles={['USER']}>
                            <UserDashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/orders" element={
                        <ProtectedRoute allowedRoles={['USER']}>
                            <UserOrders />
                        </ProtectedRoute>
                    } />
                    <Route path="/orders/new" element={
                        <ProtectedRoute allowedRoles={['USER']}>
                            <NewOrder />
                        </ProtectedRoute>
                    } />
                    <Route path="/orders/success" element={
                        <ProtectedRoute allowedRoles={['USER']}>
                            <OrderSuccess />
                        </ProtectedRoute>
                    } />

                    {/* Admin Routes */}
                    <Route path="/admin" element={
                        <ProtectedRoute allowedRoles={['ADMIN']}>
                            <AdminDashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/admin/users" element={
                        <ProtectedRoute allowedRoles={['ADMIN']}>
                            <AdminUsers />
                        </ProtectedRoute>
                    } />
                    <Route path="/admin/categories" element={
                        <ProtectedRoute allowedRoles={['ADMIN']}>
                            <AdminCategories />
                        </ProtectedRoute>
                    } />
                    <Route path="/admin/orders" element={
                        <ProtectedRoute allowedRoles={['ADMIN']}>
                            <AdminOrders />
                        </ProtectedRoute>
                    } />
                    <Route path="/admin/view-as-user/:userId" element={
                        <ProtectedRoute allowedRoles={['ADMIN']}>
                            <ViewAsUser />
                        </ProtectedRoute>
                    } />

                    {/* Technician Routes */}
                    <Route path="/technician" element={
                        <ProtectedRoute allowedRoles={['TECHNICIAN']}>
                            <TechnicianDashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/technician/orders" element={
                        <ProtectedRoute allowedRoles={['TECHNICIAN']}>
                            <TechnicianOrders />
                        </ProtectedRoute>
                    } />

                    {/* Catch all */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
};

export default App;
