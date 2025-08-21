import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const AdminDashboard = () => {
    const location = useLocation();
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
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
        {
            id: 'dashboard',
            name: 'Dashboard',
            icon: 'fas fa-th-large',
            path: '/admin-dashboard',
            color: 'text-blue-600',
            bgColor: 'bg-blue-100'
        },
        {
            id: 'manage-clients',
            name: 'Manage Clients',
            icon: 'fas fa-user-friends',
            path: '/admin-dashboard/manage-clients',
            color: 'text-green-600',
            bgColor: 'bg-green-100'
        },
        {
            id: 'manage-coaches',
            name: 'Manage Coaches',
            icon: 'fas fa-user-tie',
            path: '/admin-dashboard/manage-coaches',
            color: 'text-purple-600',
            bgColor: 'bg-purple-100'
        },
        {
            id: 'announcements',
            name: 'Announcements',
            icon: 'fas fa-bullhorn',
            path: '/admin-dashboard/announcements',
            color: 'text-orange-600',
            bgColor: 'bg-orange-100'
        },
        {
            id: 'equipment',
            name: 'Equipment',
            icon: 'fas fa-dumbbell',
            path: '/admin-dashboard/equipment',
            color: 'text-red-600',
            bgColor: 'bg-red-100'
        },
        {
            id: 'shop-products',
            name: 'Shop Products',
            icon: 'fas fa-store',
            path: '/admin-dashboard/shop-products',
            color: 'text-indigo-600',
            bgColor: 'bg-indigo-100'
        },
        {
            id: 'bookings',
            name: 'Bookings Overview',
            icon: 'fas fa-calendar',
            path: '/admin-dashboard/bookings',
            color: 'text-teal-600',
            bgColor: 'bg-teal-100'
        },
        {
            id: 'reports',
            name: 'Reports/Payments',
            icon: 'fas fa-file-invoice-dollar',
            path: '/admin-dashboard/reports',
            color: 'text-yellow-600',
            bgColor: 'bg-yellow-100'
        },
        {
            id: 'checkin-clients',
            name: 'Check-In Clients',
            icon: 'fas fa-clipboard-check',
            path: '/admin-dashboard/checkin-clients',
            color: 'text-pink-600',
            bgColor: 'bg-pink-100'
        },
        {
            id: 'settings',
            name: 'Settings',
            icon: 'fas fa-cog',
            path: '/admin-dashboard/settings',
            color: 'text-gray-600',
            bgColor: 'bg-gray-100'
        },
    ];

    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <div className={`${sidebarCollapsed ? 'w-16' : 'w-64'} bg-white shadow-lg transition-all duration-300 ease-in-out`}>
                {/* Logo */}
                <div className="p-6 border-b">
                    <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-[#c53445] rounded-sm flex items-center justify-center">
                            <i className="fas fa-star text-white text-sm"></i>
                        </div>
                        {!sidebarCollapsed && (
                            <span className="text-xl font-bold text-[#c53445]">ApexFit</span>
                        )}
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
                                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors group ${activeTab === item.id
                                            ? `${item.bgColor} ${item.color}`
                                            : 'text-gray-700 hover:bg-gray-50'
                                        }`}
                                    title={sidebarCollapsed ? item.name : ''}
                                >
                                    <i className={`${item.icon} w-5 h-5 ${activeTab === item.id ? item.color : 'group-hover:' + item.color}`}></i>
                                    {!sidebarCollapsed && (
                                        <span className="font-medium">{item.name}</span>
                                    )}
                                </Link>
                            </li>
                        ))}
                        {/* Logout */}
                        <li className="pt-4 border-t">
                            <button
                                onClick={handleLogout}
                                className="flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-gray-700 hover:bg-gray-50 hover:text-red-600 w-full group"
                                title={sidebarCollapsed ? 'Logout' : ''}
                            >
                                <i className="fas fa-sign-out-alt w-5 h-5 group-hover:text-red-600"></i>
                                {!sidebarCollapsed && (
                                    <span className="font-medium">Logout</span>
                                )}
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
                        <div className="flex items-center space-x-4">
                            {/* Sidebar Toggle Button */}
                            <button
                                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                                title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                            >
                                <i className={`fas ${sidebarCollapsed ? 'fa-chevron-right' : 'fa-chevron-left'} text-gray-600`}></i>
                            </button>
                            <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                        </div>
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
