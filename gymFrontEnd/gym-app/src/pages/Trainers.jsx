import { Link } from 'react-router-dom';
import { Star, Search, ChevronDown } from 'lucide-react';
import { useState } from 'react';

const Trainers = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All Categories');
    const [selectedRating, setSelectedRating] = useState('Any Rating');
    const [selectedAvailability, setSelectedAvailability] = useState('Any Availability');

    const trainers = [
        {
            id: 'jessica-lee',
            name: 'Jessica Lee',
            rating: 4.9,
            specializations: 'Strength Training, Weight Loss, Nutrition Coaching',
            image: '/trainers/jessica-lee.jpg'
        },
        {
            id: 'michael-chen',
            name: 'Michael Chen',
            rating: 4.7,
            specializations: 'Cardio & Endurance, HIIT, Functional Fitness',
            image: '/trainers/michael-chen.jpg'
        },
        {
            id: 'sarah-miller',
            name: 'Sarah Miller',
            rating: 4.8,
            specializations: 'Yoga & Flexibility, Pilates, Mind-Body Connection',
            image: '/trainers/sarah-miller.jpg'
        },
        {
            id: 'david-kim',
            name: 'David Kim',
            rating: 4.6,
            specializations: 'CrossFit, Powerlifting, Sports Performance',
            image: '/trainers/david-kim.jpg'
        },
        {
            id: 'emily-white',
            name: 'Emily White',
            rating: 5.0,
            specializations: 'Post-Natal Fitness, Senior Fitness, Rehabilitation',
            image: '/trainers/emily-white.jpg'
        },
        {
            id: 'chris-green',
            name: 'Chris Green',
            rating: 4.5,
            specializations: 'Strength & Conditioning, Muscle Gain, Bodybuilding',
            image: '/trainers/chris-green.jpg'
        },
        {
            id: 'olivia-brown',
            name: 'Olivia Brown',
            rating: 4.8,
            specializations: 'Kickboxing, Zumba, Dance Fitness',
            image: '/trainers/olivia-brown.jpg'
        },
        {
            id: 'daniel-lee',
            name: 'Daniel Lee',
            rating: 4.7,
            specializations: 'Youth Fitness, Plyometrics, Agility Training',
            image: '/trainers/daniel-lee.jpg'
        }
    ];

    const renderStars = (rating) => {
        return [...Array(5)].map((_, i) => (
            <Star
                key={i}
                className={`h-4 w-4 ${i < Math.floor(rating) ? 'text-yellow-400 fill-current' : i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
            />
        ));
    };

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
                        {/* Category Filter */}
                        <div className="relative">
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                            >
                                <option>All Categories</option>
                                <option>Strength Training</option>
                                <option>Cardio & Endurance</option>
                                <option>Yoga & Flexibility</option>
                                <option>CrossFit</option>
                                <option>Nutrition</option>
                                <option>Rehabilitation</option>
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

                        {/* Availability Filter */}
                        <div className="relative">
                            <select
                                value={selectedAvailability}
                                onChange={(e) => setSelectedAvailability(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                            >
                                <option>Any Availability</option>
                                <option>Available Now</option>
                                <option>Weekdays</option>
                                <option>Weekends</option>
                                <option>Evenings</option>
                                <option>Mornings</option>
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
                        Our Elite Trainers
                    </h1>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {trainers.map((trainer) => (
                            <div key={trainer.id} className="bg-white rounded-lg shadow-md p-6 text-center hover:shadow-lg transition-shadow">
                                {/* Trainer Image */}
                                <div className="w-24 h-24 bg-gray-300 rounded-full mx-auto mb-4 flex items-center justify-center">
                                    <span className="text-gray-600 text-sm">Photo</span>
                                </div>

                                {/* Trainer Name */}
                                <h3 className="text-lg font-bold text-gray-900 mb-2">{trainer.name}</h3>

                                {/* Rating */}
                                <div className="flex justify-center items-center mb-3">
                                    <div className="flex space-x-1">
                                        {renderStars(trainer.rating)}
                                    </div>
                                    <span className="ml-2 text-sm text-gray-600">({trainer.rating})</span>
                                </div>

                                {/* Specializations */}
                                <p className="text-gray-600 text-sm mb-4">
                                    {trainer.specializations}
                                </p>

                                {/* View Profile Button */}
                                <Link
                                    to={`/trainers/${trainer.id}`}
                                    className="bg-[#c53445] text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-[#b02e3d] transition-colors inline-block"
                                >
                                    View Profile
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Trainers;
