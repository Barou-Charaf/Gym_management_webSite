import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const CoachDashboard = () => {
    const location = useLocation();
    const [activeTab, setActiveTab] = useState(() => {
        const path = location.pathname;
        if (path.includes('/coach-dashboard/clients')) return 'clients';
        if (path.includes('/coach-dashboard/bookings')) return 'bookings';
        if (path.includes('/coach-dashboard/chat')) return 'chat';
        if (path.includes('/coach-dashboard/profile')) return 'profile';
        return 'dashboard'; // default
    });

    const navigationItems = [
        {
            id: 'dashboard',
            name: 'Dashboard',
            icon: 'fas fa-th-large',
            path: '/coach-dashboard'
        },
        {
            id: 'clients',
            name: 'My Clients',
            icon: 'fas fa-users',
            path: '/coach-dashboard/clients'
        },
        {
            id: 'bookings',
            name: 'Bookings',
            icon: 'fas fa-calendar',
            path: '/coach-dashboard/bookings'
        },
        {
            id: 'chat',
            name: 'Chat',
            icon: 'fas fa-comments',
            path: '/coach-dashboard/chat'
        },
        {
            id: 'profile',
            name: 'Profile Settings',
            icon: 'fas fa-user',
            path: '/coach-dashboard/profile'
        }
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
                        <div></div> {/* Spacer */}
                        <div className="flex items-center space-x-4">
                            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                                <i className="fas fa-user text-gray-600"></i>
                            </div>
                            <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                                <i className="fas fa-user text-gray-600"></i>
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

export default CoachDashboard;
