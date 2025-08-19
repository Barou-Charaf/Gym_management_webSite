import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';

const Home = () => {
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
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                        {/* Trainer 1 - Coach Elena Rodriguez */}
                        <div className="bg-white rounded-lg shadow-md p-6 text-center">
                            <div className="w-24 h-24 bg-gray-300 rounded-full mx-auto mb-4 flex items-center justify-center">
                                <span className="text-gray-600 text-sm">Photo</span>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Coach Elena Rodriguez</h3>
                            <div className="flex justify-center items-center mb-3">
                                <div className="flex space-x-1">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`h-4 w-4 ${i < 5 ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                                    ))}
                                </div>
                                <span className="ml-2 text-sm text-gray-600">(5.0)</span>
                            </div>
                            <p className="text-gray-600 text-sm mb-4">
                                Specializing in strength & conditioning. Elena's progressive training methods empower clients to achieve peak performance safely.
                            </p>
                            <Link
                                to="/trainers/elena"
                                className="text-[#c53445] text-sm font-medium hover:text-[#b02e3d]"
                            >
                                View Profile
                            </Link>
                        </div>

                        {/* Trainer 2 - Coach Marcus 'The Beast' Thorne */}
                        <div className="bg-white rounded-lg shadow-md p-6 text-center">
                            <div className="w-24 h-24 bg-gray-300 rounded-full mx-auto mb-4 flex items-center justify-center">
                                <span className="text-gray-600 text-sm">Photo</span>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Coach Marcus 'The Beast' Thorne</h3>
                            <div className="flex justify-center items-center mb-3">
                                <div className="flex space-x-1">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`h-4 w-4 ${i < 4.9 ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                                    ))}
                                </div>
                                <span className="ml-2 text-sm text-gray-600">(4.9)</span>
                            </div>
                            <p className="text-gray-600 text-sm mb-4">
                                Bodybuilding and competitive fitness expert. Marcus focuses on muscle growth, cutting, and competition prep for serious athletes.
                            </p>
                            <Link
                                to="/trainers/marcus"
                                className="text-[#c53445] text-sm font-medium hover:text-[#b02e3d]"
                            >
                                View Profile
                            </Link>
                        </div>

                        {/* Trainer 3 - Coach Sarah Chen */}
                        <div className="bg-white rounded-lg shadow-md p-6 text-center">
                            <div className="w-24 h-24 bg-gray-300 rounded-full mx-auto mb-4 flex items-center justify-center">
                                <span className="text-gray-600 text-sm">Photo</span>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Coach Sarah Chen</h3>
                            <div className="flex justify-center items-center mb-3">
                                <div className="flex space-x-1">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`h-4 w-4 ${i < 4.8 ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                                    ))}
                                </div>
                                <span className="ml-2 text-sm text-gray-600">(4.8)</span>
                            </div>
                            <p className="text-gray-600 text-sm mb-4">
                                Holistic wellness coach, specializing in nutrition and functional fitness. Sarah helps clients build sustainable healthy habits.
                            </p>
                            <Link
                                to="/trainers/sarah"
                                className="text-[#c53445] text-sm font-medium hover:text-[#b02e3d]"
                            >
                                View Profile
                            </Link>
                        </div>

                        {/* Trainer 4 - Coach David Kim */}
                        <div className="bg-white rounded-lg shadow-md p-6 text-center">
                            <div className="w-24 h-24 bg-gray-300 rounded-full mx-auto mb-4 flex items-center justify-center">
                                <span className="text-gray-600 text-sm">Photo</span>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Coach David Kim</h3>
                            <div className="flex justify-center items-center mb-3">
                                <div className="flex space-x-1">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`h-4 w-4 ${i < 4.7 ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                                    ))}
                                </div>
                                <span className="ml-2 text-sm text-gray-600">(4.7)</span>
                            </div>
                            <p className="text-gray-600 text-sm mb-4">
                                Certified yoga instructor and mobility specialist. David helps clients improve flexibility, balance, and injury prevention.
                            </p>
                            <Link
                                to="/trainers/david"
                                className="text-[#c53445] text-sm font-medium hover:text-[#b02e3d]"
                            >
                                View Profile
                            </Link>
                        </div>
                    </div>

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

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                        {/* Announcement 1 */}
                        <div className="bg-white rounded-lg shadow-md p-6 border">
                            <h3 className="text-xl font-bold text-gray-900 mb-2">New Group Classes Launching!</h3>
                            <p className="text-gray-500 text-sm mb-3">October 28, 2024</p>
                            <p className="text-gray-600">
                                Exciting new group fitness classes including HIIT, Zumba, and Yoga are starting next month. Check the schedule and sign up!
                            </p>
                        </div>

                        {/* Announcement 2 */}
                        <div className="bg-white rounded-lg shadow-md p-6 border">
                            <h3 className="text-xl font-bold text-gray-900 mb-2">ApexFit Gym Expansion Complete</h3>
                            <p className="text-gray-500 text-sm mb-3">October 20, 2024</p>
                            <p className="text-gray-600">
                                Our gym facility has been expanded with new state-of-the-art equipment and a dedicated functional training zone.
                            </p>
                        </div>

                        {/* Announcement 3 */}
                        <div className="bg-white rounded-lg shadow-md p-6 border">
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Holiday Membership Offers</h3>
                            <p className="text-gray-500 text-sm mb-3">October 15, 2024</p>
                            <p className="text-gray-600">
                                Don't miss out on our exclusive holiday membership deals! Limited slots available for new members. Inquire at reception.
                            </p>
                        </div>
                    </div>

                    {/* Location Section */}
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
