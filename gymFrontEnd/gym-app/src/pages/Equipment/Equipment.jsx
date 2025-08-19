import { Link } from 'react-router-dom';
import { Star, Search, ChevronDown } from 'lucide-react';
import { useState } from 'react';

const Equipment = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All Categories');
    const [selectedStatus, setSelectedStatus] = useState('All Status');
    const [selectedCondition, setSelectedCondition] = useState('All Conditions');

    const equipment = [
        {
            id: 'treadmill',
            name: 'TechnoGym Treadmill',
            category: 'Cardio',
            status: 'Available',
            image: '/equipment/treadmill.jpg'
        },
        {
            id: 'barbell-set',
            name: 'Olympic Barbell Set',
            category: 'Strength',
            status: 'In Use',
            image: '/equipment/barbell-set.jpg'
        },
        {
            id: 'stationary-bike',
            name: 'Schwinn IC4 Bike',
            category: 'Cardio',
            status: 'Available',
            image: '/equipment/stationary-bike.jpg'
        },
        {
            id: 'weight-bench',
            name: 'Adjustable Weight Bench',
            category: 'Strength',
            status: 'Available',
            image: '/equipment/weight-bench.jpg'
        },
        {
            id: 'rowing-machine',
            name: 'Concept2 RowErg',
            category: 'Cardio',
            status: 'In Use',
            image: '/equipment/rowing-machine.jpg'
        },
        {
            id: 'elliptical',
            name: 'Life Fitness Elliptical',
            category: 'Cardio',
            status: 'Under Maintenance',
            image: '/equipment/elliptical.jpg'
        },
        {
            id: 'dumbbell-rack',
            name: 'Rubber Hex Dumbbell Rack',
            category: 'Strength',
            status: 'Available',
            image: '/equipment/dumbbell-rack.jpg'
        },
        {
            id: 'cable-machine',
            name: 'Cable Crossover Machine',
            category: 'Strength',
            status: 'Available',
            image: '/equipment/cable-machine.jpg'
        },
        {
            id: 'plyometric-boxes',
            name: 'Plyometric Box Set',
            category: 'Functional',
            status: 'Available',
            image: '/equipment/plyometric-boxes.jpg'
        },
        {
            id: 'kettlebells',
            name: 'Kettlebell Collection',
            category: 'Functional',
            status: 'Available',
            image: '/equipment/kettlebells.jpg'
        },
        {
            id: 'trx-trainer',
            name: 'TRX Suspension Trainer',
            category: 'Functional',
            status: 'Available',
            image: '/equipment/trx-trainer.jpg'
        },
        {
            id: 'yoga-mats',
            name: 'Yoga Mat Stack',
            category: 'Accessories',
            status: 'Available',
            image: '/equipment/yoga-mats.jpg'
        }
    ];

    const getStatusColor = (status) => {
        switch (status) {
            case 'Available':
                return 'bg-[#c53445] text-white';
            case 'In Use':
                return 'bg-purple-600 text-white';
            case 'Under Maintenance':
                return 'bg-orange-500 text-white';
            default:
                return 'bg-gray-500 text-white';
        }
    };

    const getCategoryIcon = (category) => {
        switch (category) {
            case 'Cardio':
                return 'fas fa-heartbeat';
            case 'Strength':
                return 'fas fa-dumbbell';
            case 'Functional':
                return 'fas fa-running';
            case 'Accessories':
                return 'fas fa-dumbbell';
            default:
                return 'fas fa-cog';
        }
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
                                className="text-[#c53445] px-3 py-2 text-sm font-medium transition-colors"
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

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Title and Description */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        Gym Equipment
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Explore our state-of-the-art gym equipment, optimized for your fitness journey. Check real-time status and find what you need.
                    </p>
                </div>

                {/* Search and Filter Bar */}
                <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {/* Search Input */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                            <input
                                type="text"
                                placeholder="Search equipment..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                            />
                        </div>

                        {/* Category Filter */}
                        <div className="relative">
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-[#c53445] focus:border-transparent pr-8"
                            >
                                <option>All Categories</option>
                                <option>Cardio</option>
                                <option>Strength</option>
                                <option>Functional</option>
                                <option>Accessories</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 pointer-events-none" />
                        </div>

                        {/* Status Filter */}
                        <div className="relative">
                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-[#c53445] focus:border-transparent pr-8"
                            >
                                <option>All Status</option>
                                <option>Available</option>
                                <option>In Use</option>
                                <option>Under Maintenance</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 pointer-events-none" />
                        </div>

                        {/* Condition Filter */}
                        <div className="relative">
                            <select
                                value={selectedCondition}
                                onChange={(e) => setSelectedCondition(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-[#c53445] focus:border-transparent pr-8"
                            >
                                <option>All Conditions</option>
                                <option>Excellent</option>
                                <option>Good</option>
                                <option>Fair</option>
                                <option>Needs Repair</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 pointer-events-none" />
                        </div>
                    </div>
                </div>

                {/* Equipment Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {equipment.map((item) => (
                        <div key={item.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                            {/* Equipment Image */}
                            <div className="aspect-square bg-gray-200 flex items-center justify-center">
                                <i className={`${getCategoryIcon(item.category)} text-4xl text-gray-400`}></i>
                            </div>

                            {/* Equipment Info */}
                            <div className="p-4">
                                <h3 className="font-bold text-gray-900 mb-2">
                                    {item.name}
                                </h3>
                                <p className="text-gray-600 text-sm mb-3">
                                    <i className={`${getCategoryIcon(item.category)} mr-2`}></i>
                                    {item.category}
                                </p>

                                {/* Status Button */}
                                <div className="flex justify-between items-center">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                                        {item.status}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-white border-t py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-center">
                        <div className="flex space-x-6 mb-4 md:mb-0">
                            <Link to="/" className="text-gray-600 hover:text-[#c53445]">ApexFit</Link>
                            <Link to="/support" className="text-gray-600 hover:text-[#c53445]">Support</Link>
                            <Link to="/legal" className="text-gray-600 hover:text-[#c53445]">Legal</Link>
                        </div>
                        <div className="flex space-x-4">
                            <i className="fab fa-facebook h-5 w-5 text-gray-600 hover:text-[#c53445] cursor-pointer"></i>
                            <i className="fab fa-twitter h-5 w-5 text-gray-600 hover:text-[#c53445] cursor-pointer"></i>
                            <i className="fab fa-instagram h-5 w-5 text-gray-600 hover:text-[#c53445] cursor-pointer"></i>
                            <i className="fab fa-linkedin h-5 w-5 text-gray-600 hover:text-[#c53445] cursor-pointer"></i>
                            <i className="fab fa-youtube h-5 w-5 text-gray-600 hover:text-[#c53445] cursor-pointer"></i>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Equipment;
