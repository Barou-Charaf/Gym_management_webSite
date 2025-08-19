import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const AdminDashboard = () => {
    const location = useLocation();
    const [activeTab, setActiveTab] = useState(() => {
        const path = location.pathname;
        if (path === '/admin-dashboard' || path === '/admin-dashboard/') return 'dashboard';
        if (path.includes('/admin-dashboard/manage-clients')) return 'manage-clients';
        if (path.includes('/admin-dashboard/manage-coaches')) return 'manage-coaches';
        if (path.includes('/admin-dashboard/announcements')) return 'announcements';
        if (path.includes('/admin-dashboard/equipment')) return 'equipment';
        if (path.includes('/admin-dashboard/shop-products')) return 'shop-products';
        if (path.includes('/admin-dashboard/bookings')) return 'bookings';
        if (path.includes('/admin-dashboard/reports')) return 'reports';
        if (path.includes('/admin-dashboard/settings')) return 'settings';
        if (path.includes('/admin-dashboard/checkin-clients')) return 'checkin-clients';
        return 'dashboard';
    });

    const navigationItems = [
        { id: 'dashboard', name: 'Dashboard', icon: 'fas fa-th-large', path: '/admin-dashboard' },
        { id: 'manage-clients', name: 'Manage Clients', icon: 'fas fa-user-friends', path: '/admin-dashboard/manage-clients' },
        { id: 'manage-coaches', name: 'Manage Coaches', icon: 'fas fa-user-tie', path: '/admin-dashboard/manage-coaches' },
        { id: 'announcements', name: 'Announcements', icon: 'fas fa-bullhorn', path: '/admin-dashboard/announcements' },
        { id: 'equipment', name: 'Equipment', icon: 'fas fa-dumbbell', path: '/admin-dashboard/equipment' },
        { id: 'shop-products', name: 'Shop Products', icon: 'fas fa-store', path: '/admin-dashboard/shop-products' },
        { id: 'bookings', name: 'Bookings Overview', icon: 'fas fa-calendar', path: '/admin-dashboard/bookings' },
        { id: 'reports', name: 'Reports/Payments', icon: 'fas fa-file-invoice-dollar', path: '/admin-dashboard/reports' },
        { id: 'checkin-clients', name: 'Check-In Clients', icon: 'fas fa-clipboard-check', path: '/admin-dashboard/checkin-clients' },
        { id: 'settings', name: 'Settings', icon: 'fas fa-cog', path: '/admin-dashboard/settings' },
    ];

    const { logout } = useAuth();
    const navigate = useNavigate();
    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <div className="w-64 bg-white shadow-lg">
                {/* Logo */}
                <div className="p-6 border-b">
                    <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-[#c53445] rounded-sm flex items-center justify-center">
                            <i className="fas fa-star text-white text-sm"></i>
                        </div>
                        <span className="text-xl font-bold text-[#c53445]">ApexFit</span>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="p-4">
                    <ul className="space-y-2">
                        {navigationItems.map((item) => (
                            <li key={item.id}>
                                <Link
                                    to={item.path}
                                    onClick={() => setActiveTab(item.id)}
                                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === item.id
                                            ? 'bg-gray-100 text-[#c53445]'
                                            : 'text-gray-700 hover:bg-gray-50 hover:text-[#c53445]'
                                        }`}
                                >
                                    <i className={`${item.icon} w-5 h-5`}></i>
                                    <span className="font-medium">{item.name}</span>
                                </Link>
                            </li>
                        ))}
                        {/* Logout */}
                        <li className="pt-4 border-t">
                            <button
                                onClick={handleLogout}
                                className="flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-gray-700 hover:bg-gray-50 hover:text-[#c53445] w-full"
                            >
                                <i className="fas fa-sign-out-alt w-5 h-5"></i>
                                <span className="font-medium">Logout</span>
                            </button>
                        </li>
                    </ul>
                </nav>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
                {/* Top Header */}
                <header className="bg-white shadow-sm border-b px-6 py-4">
                    <div className="flex justify-between items-center">
                        <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                        <div className="flex items-center space-x-4">
                            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                                <i className="fas fa-user-shield text-gray-600"></i>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;
