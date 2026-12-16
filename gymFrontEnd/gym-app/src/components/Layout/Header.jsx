import { API_BASE_URL } from '../../config.js';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';
import { clientApi, coachApi } from '../../services/api';

const Header = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const [userProfile, setUserProfile] = useState(null);
    const [loadingProfile, setLoadingProfile] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
        setIsMobileMenuOpen(false);
    };

    // Function to get dashboard URL based on user role
    const getDashboardUrl = () => {
        if (!user) return '/';

        // Convert role to lowercase for comparison since AuthContext stores it in lowercase
        const userRole = user.role ? user.role.toLowerCase() : '';

        switch (userRole) {
            case 'admin':
                return '/admin-dashboard';
            case 'coach':
                return '/coach-dashboard';
            case 'client':
                return '/dashboard';
            default:
                console.log('Unknown role:', userRole, 'User:', user);
                return '/';
        }
    };

    // Function to get profile image or fallback
    const getProfileImage = () => {
        if (!user) return null;

        // Convert role to lowercase for comparison
        const userRole = user.role ? user.role.toLowerCase() : '';

        if (userRole === 'admin') {
            // Admin uses the app logo
            return '/src/assets/Logo.png';
        }

        // Use profile data if available, otherwise fall back to user data
        const profileData = userProfile || user;
        if (profileData?.profilePictureUrl) {
            return getImageUrl(profileData.profilePictureUrl);
        }

        // Fallback for users without profile picture
        return null;
    };

    // Helper function to construct image URL (same pattern as other components)
    const getImageUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        // If the URL already starts with /uploads/, use it as is
        if (url.startsWith('/uploads/')) {
            return `${API_BASE_URL}${url}`;
        }
        // Otherwise, assume it's just a filename
        return `${API_BASE_URL}/uploads/profile-pictures/${url}`;
    };

    // Function to check if user has a profile image
    const hasProfileImage = () => {
        return getProfileImage() !== null;
    };

    // Fetch user profile data when authenticated
    useEffect(() => {
        const fetchUserProfile = async () => {
            if (!isAuthenticated() || !user) return;

            try {
                setLoadingProfile(true);
                const userRole = user.role ? user.role.toLowerCase() : '';

                let response;
                if (userRole === 'client') {
                    response = await clientApi.getMyProfile();
                } else if (userRole === 'coach') {
                    response = await coachApi.getMyProfile();
                } else {
                    // Admin doesn't need profile fetch
                    return;
                }

                setUserProfile(response.data);
            } catch (error) {
                console.error('Error fetching user profile:', error);
                // Don't show error toast as this is not critical
            } finally {
                setLoadingProfile(false);
            }
        };

        fetchUserProfile();
    }, [user, isAuthenticated]);

    return (
        <header className="bg-white shadow-sm border-b py-4">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <div className="flex items-center pt-5">
                        <Link to="/">
                            <img src="/src/assets/Logo.png" alt="SALAM GYM Logo" className="w-16 object-contain mb-10" />
                        </Link>
                    </div>

                    {/* Navigation */}
                    <nav className="hidden md:flex space-x-8">
                        <Link
                            to="/equipment"
                            className="text-gray-900 hover:text-[#c53445] px-3 py-2 text-sm font-medium transition-colors"
                        >
                            Equipment
                        </Link>
                        <Link
                            to="/shop"
                            className="text-gray-900 hover:text-[#c53445] px-3 py-2 text-sm font-medium transition-colors"
                        >
                            Shop
                        </Link>
                        <Link
                            to="/trainers"
                            className="text-gray-900 hover:text-[#c53445] px-3 py-2 text-sm font-medium transition-colors"
                        >
                            Trainers
                        </Link>
                    </nav>

                    {/* Mobile menu toggle */}
                    <div className="md:hidden flex items-center">
                        <button
                            type="button"
                            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
                            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                            className="inline-flex items-center justify-center size-10 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c53445] transition-colors"
                        >
                            <i className={`fas ${isMobileMenuOpen ? 'fa-times' : 'fa-bars'} text-2xl text-gray-800`}></i>
                        </button>
                    </div>

                    {/* User Profile and Logout (desktop only) */}
                    <div className="hidden md:flex items-center space-x-3">
                        {/* User Profile Image (only show if authenticated) */}
                        {isAuthenticated() && (
                            <Link
                                to={getDashboardUrl()}
                                className="flex items-center justify-center size-10 rounded-full overflow-hidden border-2 border-gray-200 hover:border-[#c53445] transition-colors"
                                title={`Go to ${user?.role?.toLowerCase() || 'user'} dashboard (${getDashboardUrl()})`}
                                onClick={() => console.log('Profile clicked - User:', user, 'Dashboard URL:', getDashboardUrl())}
                            >
                                {hasProfileImage() ? (
                                    <img
                                        src={getProfileImage()}
                                        alt={`${user?.firstName || 'User'} profile`}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                            e.target.nextSibling.style.display = 'flex';
                                        }}
                                    />
                                ) : null}
                                <div
                                    className="w-full h-full bg-gray-300 flex items-center justify-center text-gray-600 text-xs font-medium"
                                    style={{ display: hasProfileImage() ? 'none' : 'flex' }}
                                >
                                    <i className="fas fa-user"></i>
                                </div>
                            </Link>
                        )}

                        {/* Login/Logout Button */}
                        {isAuthenticated() ? (
                            <button
                                onClick={handleLogout}
                                className="bg-[#c53445] text-white size-10 rounded-full text-sm font-medium hover:bg-[#b02e3d] transition-colors"
                                title="Logout"
                            >
                                <i className="fas fa-sign-out-alt"></i>
                            </button>
                        ) : (
                            <Link
                                to="/login"
                                className="bg-[#c53445] text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-[#b02e3d] transition-colors"
                            >
                                Login
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile menu drawer */}
            {isMobileMenuOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 bg-black/30 z-40 md:hidden"
                        onClick={() => setIsMobileMenuOpen(false)}
                    ></div>

                    {/* Drawer */}
                    <div className="fixed top-0 right-0 h-full w-72 bg-white z-50 shadow-lg md:hidden">
                        {/* Drawer header */}
                        <div className="p-6 flex items-center justify-between border-b">
                            <span className="text-lg font-semibold text-gray-900">Menu</span>
                            <button
                                type="button"
                                aria-label="Close menu"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="inline-flex items-center justify-center size-10 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c53445] transition-colors"
                            >
                                <i className="fas fa-times text-2xl text-gray-800"></i>
                            </button>
                        </div>

                        {/* Mobile user section */}
                        <div className="p-6 border-b">
                            {isAuthenticated() ? (
                                <div className="flex items-center gap-3">
                                    <Link
                                        to={getDashboardUrl()}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="flex items-center justify-center size-12 rounded-full overflow-hidden border-2 border-gray-200 hover:border-[#c53445] transition-colors"
                                        title={`Go to ${user?.role?.toLowerCase() || 'user'} dashboard`}
                                    >
                                        {hasProfileImage() ? (
                                            <img
                                                src={getProfileImage()}
                                                alt={`${user?.firstName || 'User'} profile`}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                    e.target.nextSibling.style.display = 'flex';
                                                }}
                                            />
                                        ) : null}
                                        <div
                                            className="w-full h-full bg-gray-300 flex items-center justify-center text-gray-600 text-sm font-medium"
                                            style={{ display: hasProfileImage() ? 'none' : 'flex' }}
                                        >
                                            <i className="fas fa-user"></i>
                                        </div>
                                    </Link>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-gray-900 truncate">
                                            {user?.firstName || 'User'} {user?.lastName || ''}
                                        </p>
                                        <p className="text-xs text-gray-500 truncate">
                                            {user?.email || ''}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-sm text-gray-600">
                                    You are not logged in.
                                </div>
                            )}
                        </div>

                        <nav className="p-6 space-y-4">
                            <Link
                                to="/equipment"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="flex items-center gap-3 text-gray-900 hover:text-[#c53445] text-base font-medium transition-colors"
                            >
                                <i className="fas fa-dumbbell text-[#c53445]"></i>
                                Equipment
                            </Link>
                            <Link
                                to="/shop"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="flex items-center gap-3 text-gray-900 hover:text-[#c53445] text-base font-medium transition-colors"
                            >
                                <i className="fas fa-store text-[#c53445]"></i>
                                Shop
                            </Link>
                            <Link
                                to="/trainers"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="flex items-center gap-3 text-gray-900 hover:text-[#c53445] text-base font-medium transition-colors"
                            >
                                <i className="fas fa-user-group text-[#c53445]"></i>
                                Trainers
                            </Link>
                        </nav>

                        <div className="p-6 border-t mt-4">
                            {isAuthenticated() ? (
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={handleLogout}
                                        className="flex-1 bg-[#c53445] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#b02e3d] transition-colors inline-flex items-center justify-center gap-2"
                                    >
                                        <i className="fas fa-sign-out-alt"></i>
                                        Logout
                                    </button>
                                </div>
                            ) : (
                                <Link
                                    to="/login"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="w-full inline-block text-center bg-[#c53445] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#b02e3d] transition-colors"
                                >
                                    Login
                                </Link>
                            )}
                        </div>
                    </div>
                </>
            )}
        </header>
    );
};

export default Header;
