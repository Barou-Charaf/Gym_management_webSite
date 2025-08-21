import { Link } from 'react-router-dom';
import { Star, Search, ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import { coachApi } from '../services/coachApi';
import { toast } from 'react-toastify';

const Trainers = () => {
    const [coaches, setCoaches] = useState([]);
    const [filteredCoaches, setFilteredCoaches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSpecialty, setSelectedSpecialty] = useState('All Specialties');
    const [selectedRating, setSelectedRating] = useState('Any Rating');
    const [selectedGym, setSelectedGym] = useState('All Gyms');

    useEffect(() => {
        fetchCoaches();
    }, []); // fetchCoaches is stable, no need to add to dependencies

    useEffect(() => {
        applyFilters();
    }, [coaches, searchTerm, selectedSpecialty, selectedRating, selectedGym]);

    const fetchCoaches = async () => {
        try {
            setLoading(true);
            console.log('Fetching coaches...');
            const response = await coachApi.getAvailableCoaches();
            console.log('Coaches response:', response);
            setCoaches(response.data || []);
        } catch (error) {
            console.error('Error fetching coaches:', error);
            console.error('Error details:', error.response?.data);
            console.error('Error status:', error.response?.status);
            toast.error('Failed to load coaches');
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...coaches];

        // Search by name
        if (searchTerm.trim()) {
            filtered = filtered.filter(coach =>
                coach.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                coach.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Filter by specialty
        if (selectedSpecialty !== 'All Specialties') {
            filtered = filtered.filter(coach =>
                coach.specialties?.toLowerCase().includes(selectedSpecialty.toLowerCase())
            );
        }

        // Filter by rating
        if (selectedRating !== 'Any Rating') {
            const minRating = parseFloat(selectedRating.split('+')[0]);
            filtered = filtered.filter(coach =>
                coach.averageRating >= minRating
            );
        }

        // Filter by gym
        if (selectedGym !== 'All Gyms') {
            filtered = filtered.filter(coach =>
                coach.gym?.name === selectedGym
            );
        }

        setFilteredCoaches(filtered);
    };

    const renderStars = (rating) => {
        const numRating = parseFloat(rating) || 0;
        return [...Array(5)].map((_, i) => (
            <Star
                key={i}
                className={`h-4 w-4 ${i < Math.floor(numRating) ? 'text-yellow-400 fill-current' : i < numRating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
            />
        ));
    };

    const getImageUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        return `http://localhost:9090/uploads/profile-pictures/${url}`;
    };

    const getSpecialties = () => {
        const specialties = new Set();
        coaches.forEach(coach => {
            if (coach.specialties) {
                coach.specialties.split(',').forEach(specialty => {
                    specialties.add(specialty.trim());
                });
            }
        });
        return Array.from(specialties);
    };

    const getGyms = () => {
        const gyms = new Set();
        coaches.forEach(coach => {
            if (coach.gym?.name) {
                gyms.add(coach.gym.name);
            }
        });
        return Array.from(gyms);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#c53445] mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading trainers...</p>
                </div>
            </div>
        );
    }

    console.log('Trainers component rendering, coaches:', coaches.length);

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <header className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <Link to="/" className="flex items-center space-x-2">
                            <div className="w-6 h-6 bg-[#c53445] rounded-sm flex items-center justify-center">
                                <Star className="h-4 w-4 text-white" />
                            </div>
                            <span className="text-xl font-bold text-[#c53445]">ApexFit</span>
                        </Link>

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
                                className="text-[#c53445] px-3 py-2 text-sm font-medium transition-colors"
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

                        {/* Test API Button */}
                        <button
                            onClick={async () => {
                                try {
                                    console.log('Testing API...');
                                    const response = await fetch('http://localhost:9090/coaches/public');
                                    const data = await response.json();
                                    console.log('API test response:', data);
                                    alert(`API Test: Found ${data.length} coaches`);
                                } catch (error) {
                                    console.error('API test error:', error);
                                    alert('API Test Failed: ' + error.message);
                                }
                            }}
                            className="ml-4 bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                        >
                            Test API
                        </button>
                    </div>
                </div>
            </header>

            {/* Search and Filter Section */}
            <section className="py-8 bg-white border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Search Bar */}
                    <div className="mb-6">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                            <input
                                type="text"
                                placeholder="Search by trainer name..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                            />
                        </div>
                    </div>

                    {/* Filter Dropdowns */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Specialty Filter */}
                        <div className="relative">
                            <select
                                value={selectedSpecialty}
                                onChange={(e) => setSelectedSpecialty(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                            >
                                <option>All Specialties</option>
                                {getSpecialties().map(specialty => (
                                    <option key={specialty} value={specialty}>{specialty}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 pointer-events-none" />
                        </div>

                        {/* Rating Filter */}
                        <div className="relative">
                            <select
                                value={selectedRating}
                                onChange={(e) => setSelectedRating(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                            >
                                <option>Any Rating</option>
                                <option>5.0+ Stars</option>
                                <option>4.5+ Stars</option>
                                <option>4.0+ Stars</option>
                                <option>3.5+ Stars</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 pointer-events-none" />
                        </div>

                        {/* Gym Filter */}
                        <div className="relative">
                            <select
                                value={selectedGym}
                                onChange={(e) => setSelectedGym(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                            >
                                <option>All Gyms</option>
                                {getGyms().map(gym => (
                                    <option key={gym} value={gym}>{gym}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 pointer-events-none" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Trainers Grid */}
            <section className="py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h1 className="text-4xl font-bold text-gray-900 text-center mb-12">
                        Our Elite Trainers ({coaches.length} found)
                    </h1>

                    {filteredCoaches.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-gray-500 text-lg">No trainers found matching your criteria.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {filteredCoaches.map((coach) => (
                                <div key={coach.id} className="bg-white rounded-lg shadow-md p-6 text-center hover:shadow-lg transition-shadow">
                                    {/* Coach Image */}
                                    <div className="w-24 h-24 bg-gray-300 rounded-full mx-auto mb-4 flex items-center justify-center overflow-hidden">
                                        {coach.profilePictureUrl ? (
                                            <img
                                                src={getImageUrl(coach.profilePictureUrl)}
                                                alt={`${coach.firstName} ${coach.lastName}`}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                    e.target.nextSibling.style.display = 'flex';
                                                }}
                                            />
                                        ) : null}
                                        <span className="text-gray-600 text-sm" style={{ display: coach.profilePictureUrl ? 'none' : 'flex' }}>
                                            {coach.firstName?.[0]}{coach.lastName?.[0]}
                                        </span>
                                    </div>

                                    {/* Coach Name */}
                                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                                        {coach.firstName} {coach.lastName}
                                    </h3>

                                    {/* Rating */}
                                    <div className="flex justify-center items-center mb-3">
                                        <div className="flex space-x-1">
                                            {renderStars(coach.averageRating)}
                                        </div>
                                        <span className="ml-2 text-sm text-gray-600">
                                            ({coach.averageRating?.toFixed(1) || '0.0'})
                                        </span>
                                    </div>

                                    {/* Specialties */}
                                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                        {coach.specialties || 'No specialties listed'}
                                    </p>

                                    {/* Gym */}
                                    {coach.gym?.name && (
                                        <p className="text-gray-500 text-xs mb-4">
                                            {coach.gym.name}
                                        </p>
                                    )}

                                    {/* View Profile Button */}
                                    <Link
                                        to={`/trainers/${coach.id}`}
                                        className="bg-[#c53445] text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-[#b02e3d] transition-colors inline-block"
                                    >
                                        View Profile
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default Trainers;
