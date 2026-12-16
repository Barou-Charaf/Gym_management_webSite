import CatalogCard, { CardLink } from '../components/Catalog/CatalogCard';
import Footer from '../components/Layout/Footer';
import '../components/Layout/catalog.css';
import { API_BASE_URL } from '../config.js';
import { Link } from 'react-router-dom';
import { Star, Search, ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import { coachApi } from '../services/api';
import { toast } from '../utils/notifications.js';
import Header from '../components/Layout/Header';

const Trainers = () => {
    const [coaches, setCoaches] = useState([]);
    const [filteredCoaches, setFilteredCoaches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSpecialty, setSelectedSpecialty] = useState('All Categories');
    const [selectedRating, setSelectedRating] = useState('Any Rating');
    const [selectedAvailability, setSelectedAvailability] = useState('Any Availability');

    useEffect(() => {
        fetchCoaches();
    }, []); // fetchCoaches is stable, no need to add to dependencies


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
            toast.error(error, { title: 'Failed to load coaches' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let filtered = [...coaches];

        // Search by name
        if (searchTerm.trim()) {
            filtered = filtered.filter(coach =>
                coach.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                coach.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Filter by specialty
        if (selectedSpecialty !== 'All Categories') {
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

        // Filter by availability
        if (selectedAvailability !== 'Any Availability') {
            if (selectedAvailability === 'Available') {
                filtered = filtered.filter(coach => coach.acceptNewClients);
            } else if (selectedAvailability === 'Not Available') {
                filtered = filtered.filter(coach => !coach.acceptNewClients);
            }
        }

        setFilteredCoaches(filtered);
    }, [coaches, searchTerm, selectedSpecialty, selectedRating, selectedAvailability]);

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
        <div className="sg-catalog min-h-screen bg-white">
            {/* Header */}
            <Header /><section className="sg-catalog-hero"><p>SALAM GYM / TRAINERS</p><h1>Good people. Better progress.</h1><div>Find a coach who understands your goals. Your next chapter starts with a little guidance.</div></section>

            {/* Search and Filter Section */}
            <section className="py-8 bg-white border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Search Bar */}
                    <div className="mb-6">
                        <div className="sg-filter-field relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                            <input
                                type="text"
                                aria-label="Search catalog" placeholder="Find a trainer"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                            />
                        </div>
                    </div>

                    {/* Filter Dropdowns */}
                    <div className="flex flex-col space-y-4">
                        {/* Specialty Filter */}
                        <div className="sg-filter-field relative">
                            <select aria-label="Specialty"
                                value={selectedSpecialty}
                                onChange={(e) => setSelectedSpecialty(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                            >
                                <option>All Categories</option>
                                {getSpecialties().map(specialty => (
                                    <option key={specialty} value={specialty}>{specialty}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 pointer-events-none" />
                        </div>

                        {/* Rating Filter */}
                        <div className="sg-filter-field relative">
                            <select aria-label="Minimum rating"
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

                        {/* Availability Filter */}
                        <div className="sg-filter-field relative">
                            <select aria-label="Availability"
                                value={selectedAvailability}
                                onChange={(e) => setSelectedAvailability(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                            >
                                <option>Any Availability</option>
                                <option>Available</option>
                                <option>Not Available</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 pointer-events-none" />
                        </div>

                        {/* Clear Filters Button */}
                        <div className="flex justify-end">
                            <button
                                onClick={() => {
                                    setSearchTerm('');
                                    setSelectedSpecialty('All Categories');
                                    setSelectedRating('Any Rating');
                                    setSelectedAvailability('Any Availability');
                                }}
                                className="text-sm border border-gray-300 rounded-3xl px-4 py-2 text-gray-600 hover:bg-gray-50 transition-colors"
                            >
                                Clear All Filters
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Trainers Grid */}
            <section className="py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h1 className="text-4xl font-bold text-gray-900 text-center mb-12">
                        Our Trainers
                    </h1>

                    {filteredCoaches.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-gray-500 text-lg">No trainers found matching your criteria.</p>
                        </div>
                    ) : (
                        <div className="sg-catalog-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredCoaches.map((coach) => (
                                <CatalogCard key={coach.id}
                                    image={getImageUrl(coach.profilePictureUrl)}
                                    title={`${coach.firstName} ${coach.lastName?.replace(' (Demo)', '').replace('(Demo)', '') || ''}`.trim()}
                                    category={coach.specialties || 'Personal coaching'}
                                    demo={coach.lastName?.includes('(Demo)')}
                                    description={coach.lastName?.includes('(Demo)') ? 'Explore a sample coaching profile and discover how trainer support works.' : coach.bio || 'Explore this trainer’s approach, services, and availability.'}
                                    to={`/trainers/${coach.id}`}>
                                    <span className="catalog-card-meta"><Star size={13} aria-hidden="true" />{coach.totalRatings > 0 ? `${Number(coach.averageRating).toFixed(1)} · ${coach.totalRatings} reviews` : 'No reviews yet'}</span>
                                    <CardLink to={`/trainers/${coach.id}`}>Meet trainer</CardLink>
                                </CatalogCard>
                            ))}
                        </div>
                    )}
                </div>
            </section>
            {/* Footer */}
            <Footer />
        </div>
    );
};

export default Trainers;
