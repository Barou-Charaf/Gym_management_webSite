import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { notificationApi } from '../../services/api';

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
        if (path.includes('/admin-dashboard/notifications')) return 'notifications';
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
            id: 'notifications',
            name: 'Notifications',
            icon: 'fas fa-bell',
            path: '/admin-dashboard/notifications',
            color: 'text-red-600',
            bgColor: 'bg-red-100'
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

    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        let mounted = true;
        const loadUnread = async () => {
            try {
                const res = await notificationApi.getUnreadCount();
                if (mounted) setUnreadCount(Number(res.data || 0));
            } catch (_) { }
        };
        loadUnread();
        // Refresh more frequently to stay in sync
        const id = setInterval(loadUnread, 5000); // Changed from 30000 to 5000 (5 seconds)

        // Listen for custom event to refresh unread count
        const handleRefreshUnreadCount = () => {
            loadUnread();
        };
        window.addEventListener('refreshUnreadCount', handleRefreshUnreadCount);

        return () => {
            mounted = false;
            clearInterval(id);
            window.removeEventListener('refreshUnreadCount', handleRefreshUnreadCount);
        };
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <div className={`${sidebarCollapsed ? 'w-0 hidden ' : 'w-64'} bg-white shadow-lg transition-all duration-300 ease-in-out`}>
                {/* Logo */}
                <div className="p-6 border-b">
                    <div className="flex flex-col items-center  space-x-2">
                        <div className="w-8 h-8 flex items-center justify-center">
                            <img src="/src/assets/gymlogo.jpg" alt="ApexFit Logo" className="w-full h-full object-contain" />
                        </div>
                        {!sidebarCollapsed && (
                            <span className="text-xl font-bold text-[#c53445] text-center">Association Asalam Benni Mellal</span>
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
                            <Link to="/admin-dashboard/notifications" className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
                                <i className="fas fa-bell text-gray-600"></i>
                                {unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-[#c53445] text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                                        {unreadCount}
                                    </span>
                                )}
                            </Link>
                            {/* Logout Button */}
                            <button
                                onClick={handleLogout}
                                className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-red-600 hover:text-red-700"
                                title="Logout"
                            >
                                <i className="fas fa-sign-out-alt text-lg"></i>
                            </button>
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
