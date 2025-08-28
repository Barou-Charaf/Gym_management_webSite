import { Link } from 'react-router-dom';
import { Star, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { coachApi, announcementApi } from '../services/api';

const Home = () => {
    const [topCoaches, setTopCoaches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [announcements, setAnnouncements] = useState([]);
    const [announcementsLoading, setAnnouncementsLoading] = useState(true);
    const [currentAnnouncementIndex, setCurrentAnnouncementIndex] = useState(0);

    useEffect(() => {
        const fetchTopCoaches = async () => {
            try {
                setLoading(true);
                const response = await coachApi.getTopRatedCoaches(4);
                setTopCoaches(response.data || []);
            } catch (error) {
                console.error('Error fetching top coaches:', error);
                // Fallback to empty array if API fails
                setTopCoaches([]);
            } finally {
                setLoading(false);
            }
        };

        const fetchAnnouncements = async () => {
            try {
                setAnnouncementsLoading(true);
                console.log('Fetching announcements from /announcements/latest...');

                const response = await announcementApi.getLatestAnnouncements();
                console.log('Announcements response:', response);

                if (response && response.data && response.data.length > 0) {
                    setAnnouncements(response.data);
                    console.log('Announcements set:', response.data);
                } else {
                    console.log('No announcements data in response, using fallback');
                    // Fallback announcements for testing
                    setAnnouncements([
                        {
                            id: 1,
                            title: "New Group Classes Launching!",
                            content: "We're excited to announce our new group fitness classes starting next week. Join us for HIIT, Yoga, and Strength Training sessions.",
                            createdAt: new Date().toISOString()
                        },
                        {
                            id: 2,
                            title: "Gym Equipment Upgrade",
                            content: "We've just installed brand new cardio machines and weightlifting equipment. Come check out our upgraded facilities!",
                            createdAt: new Date(Date.now() - 86400000).toISOString() // 1 day ago
                        },
                        {
                            id: 3,
                            title: "Personal Training Special Offer",
                            content: "Get 20% off your first month of personal training sessions. Limited time offer - book now!",
                            createdAt: new Date(Date.now() - 172800000).toISOString() // 2 days ago
                        }
                    ]);
                }

            } catch (error) {
                console.error('Error fetching announcements:', error);
                console.error('Error response:', error.response);
                console.error('Error status:', error.response?.status);
                console.error('Error data:', error.response?.data);
                setAnnouncements([]);
            } finally {
                setAnnouncementsLoading(false);
            }
        };

        fetchTopCoaches();
        fetchAnnouncements();
    }, []);

    const nextAnnouncement = () => {
        setCurrentAnnouncementIndex((prev) =>
            prev === announcements.length - 1 ? 0 : prev + 1
        );
    };

    const prevAnnouncement = () => {
        setCurrentAnnouncementIndex((prev) =>
            prev === 0 ? announcements.length - 1 : prev - 1
        );
    };
    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <header className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <div className="flex items-center space-x-2">
                            <div className="w-6 h-6 bg-[#c53445] rounded-sm flex items-center justify-center">
                                <Star className="h-4 w-4 text-white" />
                            </div>
                            <span className="text-xl font-bold text-[#c53445]">ApexFit</span>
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

                        {/* Login Button */}
                        <Link
                            to="/login"
                            className="bg-[#c53445] text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-[#b02e3d] transition-colors"
                        >
                            Login
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        {/* Left Content */}
                        <div>
                            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                                Unleash Your Potential at{' '}
                                <span className="text-[#c53445]">ApexFit</span>
                            </h1>
                            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                                Join a community dedicated to strength, wellness, and achieving your fitness goals with expert guidance and state-of-the-art facilities.
                            </p>
                            <Link
                                to="/register"
                                className="bg-[#c53445] text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-[#b02e3d] transition-colors inline-block"
                            >
                                Join Now
                            </Link>
                        </div>

                        {/* Right Image */}
                        <div className="relative">
                            <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl p-8 h-96 flex items-center justify-center">
                                <div className="text-center">
                                    <div className="w-32 h-32 bg-[#c53445] rounded-full mx-auto mb-4 flex items-center justify-center">
                                        <Star className="h-16 w-16 text-white" />
                                    </div>
                                    <p className="text-gray-600 text-lg">Gym Image Placeholder</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Meet Our Top Trainers Section */}
            <section className="py-20 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">
                            Meet Our Top Trainers
                        </h2>
                    </div>

                    {/* Trainer Cards */}
                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <Loader2 className="w-8 h-8 animate-spin text-[#c53445]" />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                            {topCoaches.map((coach) => (
                                <div key={coach.id} className="bg-white rounded-lg shadow-md p-6 text-center">
                                    <div className="w-24 h-24 bg-gray-300 rounded-full mx-auto mb-4 flex items-center justify-center overflow-hidden">
                                        {coach.profilePictureUrl ? (
                                            <img
                                                src={`http://localhost:9090${coach.profilePictureUrl}`}
                                                alt={`${coach.firstName} ${coach.lastName}`}
                                                className="w-full h-full object-cover rounded-full"
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                    e.target.nextSibling.style.display = 'flex';
                                                }}
                                            />
                                        ) : null}
                                        <div className={`w-full h-full flex items-center justify-center ${coach.profilePictureUrl ? 'hidden' : 'flex'}`}>
                                            <div className="w-12 h-12 bg-[#c53445] rounded-full flex items-center justify-center">
                                                <span className="text-white font-bold text-lg">
                                                    {coach.firstName ? coach.firstName.charAt(0).toUpperCase() : 'C'}
                                                    {coach.lastName ? coach.lastName.charAt(0).toUpperCase() : 'O'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                                        Coach {coach.firstName} {coach.lastName}
                                    </h3>
                                    <div className="flex justify-center items-center mb-3">
                                        <div className="flex space-x-1">
                                            {[...Array(5)].map((_, i) => (
                                                <Star
                                                    key={i}
                                                    className={`h-4 w-4 ${i < Math.floor(coach.averageRating || 0) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                                                />
                                            ))}
                                        </div>
                                        <span className="ml-2 text-sm text-gray-600">
                                            ({coach.averageRating ? coach.averageRating.toFixed(1) : '0.0'})
                                        </span>
                                    </div>
                                    <p className="text-gray-600 text-sm mb-4">
                                        {coach.specialties || 'Specialized fitness coach helping clients achieve their goals with personalized training programs.'}
                                    </p>
                                    <Link
                                        to={`/trainers/${coach.id}`}
                                        className="text-[#c53445] text-sm font-medium hover:text-[#b02e3d]"
                                    >
                                        View Profile
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Discover More Button */}
                    <div className="text-center">
                        <Link
                            to="/trainers"
                            className="bg-white border-2 border-[#c53445] text-[#c53445] px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-50 transition-colors inline-block"
                        >
                            Discover More Trainers
                        </Link>
                    </div>
                </div>
            </section>

            {/* Latest Announcements Section */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">
                            Latest Announcements
                        </h2>
                    </div>

                    {announcementsLoading ? (
                        <div className="flex justify-center items-center h-64">
                            <Loader2 className="w-8 h-8 animate-spin text-[#c53445]" />
                        </div>
                    ) : announcements.length > 0 ? (
                        <div className="relative max-w-4xl mx-auto">
                            {/* Announcement Card */}
                            <div className="bg-gray-50 rounded-lg shadow-md p-8 relative">
                                {/* Red accent line at top */}
                                <div className="absolute top-0 left-0 right-0 h-1 bg-[#c53445] rounded-t-lg"></div>

                                {/* Announcement Content */}
                                <div className="mt-4">
                                    <h3 className="text-2xl font-bold text-gray-900 mb-3">
                                        {announcements[currentAnnouncementIndex]?.title || 'No Title'}
                                    </h3>
                                    <p className="text-[#c53445] text-sm font-medium mb-4">
                                        {announcements[currentAnnouncementIndex]?.createdAt
                                            ? new Date(announcements[currentAnnouncementIndex].createdAt).toLocaleDateString('en-US', {
                                                day: 'numeric',
                                                month: 'long',
                                                year: 'numeric'
                                            })
                                            : 'No Date'
                                        }
                                    </p>
                                    <p className="text-gray-700 leading-relaxed">
                                        {announcements[currentAnnouncementIndex]?.content || 'No content available.'}
                                    </p>
                                </div>
                            </div>

                            {/* Navigation Controls */}
                            <div className="flex justify-between items-center mt-8">
                                {/* Left Arrow */}
                                <button
                                    onClick={prevAnnouncement}
                                    className="w-12 h-12 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors"
                                    aria-label="Previous announcement"
                                >
                                    <ChevronLeft className="w-6 h-6 text-gray-600" />
                                </button>

                                {/* Pagination Dots */}
                                <div className="flex space-x-2">
                                    {announcements.map((_, index) => (
                                        <button
                                            key={index}
                                            onClick={() => setCurrentAnnouncementIndex(index)}
                                            className={`w-3 h-3 rounded-full transition-colors ${index === currentAnnouncementIndex
                                                ? 'bg-[#c53445]'
                                                : 'bg-gray-400'
                                                }`}
                                            aria-label={`Go to announcement ${index + 1}`}
                                        />
                                    ))}
                                </div>

                                {/* Right Arrow */}
                                <button
                                    onClick={nextAnnouncement}
                                    className="w-12 h-12 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors"
                                    aria-label="Next announcement"
                                >
                                    <ChevronRight className="w-6 h-6 text-gray-600" />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-gray-500 text-lg">No announcements available at the moment.</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Location Section */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">
                            Our Location
                        </h2>
                        <p className="text-gray-600 mb-8">
                            123 Fitness Way, Sportsville, CA 90210, United States
                        </p>
                        <div className="bg-gray-200 rounded-lg h-64 flex items-center justify-center">
                            <p className="text-gray-600">Map Placeholder</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-center">
                        <div className="flex space-x-6 mb-4 md:mb-0">
                            <Link to="/" className="text-gray-400 hover:text-white">ApexFit</Link>
                            <Link to="/support" className="text-gray-400 hover:text-white">Support</Link>
                            <Link to="/legal" className="text-gray-400 hover:text-white">Legal</Link>
                        </div>
                        <div className="flex space-x-4">
                            <a href="#" className="text-gray-400 hover:text-white">
                                <span className="sr-only">Facebook</span>
                                <div className="w-6 h-6 bg-gray-400 rounded"></div>
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white">
                                <span className="sr-only">Twitter</span>
                                <div className="w-6 h-6 bg-gray-400 rounded"></div>
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white">
                                <span className="sr-only">Instagram</span>
                                <div className="w-6 h-6 bg-gray-400 rounded"></div>
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white">
                                <span className="sr-only">LinkedIn</span>
                                <div className="w-6 h-6 bg-gray-400 rounded"></div>
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white">
                                <span className="sr-only">YouTube</span>
                                <div className="w-6 h-6 bg-gray-400 rounded"></div>
                            </a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Home;
