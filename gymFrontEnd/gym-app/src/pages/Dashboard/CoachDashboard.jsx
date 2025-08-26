import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { coachApi } from '../../services/api.js';

const CoachDashboard = () => {
    const location = useLocation();
    const { user } = useAuth();
    const [coachProfile, setCoachProfile] = useState(null);
    const [loading, setLoading] = useState(true);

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

    // Load coach profile
    const loadCoachProfile = async () => {
        try {
            setLoading(true);
            const response = await coachApi.getMyProfile();
            setCoachProfile(response.data);
        } catch (error) {
            console.error('Error loading coach profile:', error);
        } finally {
            setLoading(false);
        }
    };

    // Get image URL helper
    const getImageUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        return `http://localhost:9090${url}`;
    };

    useEffect(() => {
        if (user?.token) {
            loadCoachProfile();
        }
    }, [user]);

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
                        <div className="flex items-center space-x-4">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Welcome back, {coachProfile?.firstName || 'Coach'}!
                            </h2>
                        </div>
                        <div className="flex items-center space-x-4">
                            {/* Notifications */}
                            <div className="relative">
                                <button className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors">
                                    <i className="fas fa-bell text-gray-600 text-sm"></i>
                                </button>
                                {/* Notification badge */}
                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                                    3
                                </span>
                            </div>

                            {/* Profile */}
                            <div className="flex items-center space-x-3">
                                <div className="text-right">
                                    <p className="text-sm font-medium text-gray-900">
                                        {coachProfile?.firstName} {coachProfile?.lastName}
                                    </p>
                                    <p className="text-xs text-gray-500">Coach</p>
                                </div>
                                <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden">
                                    {coachProfile?.profilePictureUrl ? (
                                        <img
                                            src={getImageUrl(coachProfile.profilePictureUrl)}
                                            alt="Profile"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <i className="fas fa-user text-gray-600"></i>
                                    )}
                                </div>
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
