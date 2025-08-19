import { Link, useParams } from 'react-router-dom';
import { Star, MessageCircle } from 'lucide-react';

const TrainerProfile = () => {
    const { trainerId } = useParams();

    // Mock trainer data - in a real app, this would come from an API
    const trainer = {
        id: 'elena-rodriguez',
        name: 'Coach Elena Rodriguez',
        tagline: 'Empowering your fitness journey with personalized strength and conditioning.',
        image: '/trainers/elena-rodriguez.jpg',
        rating: 4.9,
        reviewCount: 85,
        about: 'Elena is a passionate and certified personal trainer with over 10 years of experience helping clients achieve their fitness goals. Specializing in functional training, strength building, and endurance coaching, she believes in a holistic approach to wellness. Elena customizes every workout plan to fit individual needs, ensuring sustainable results and a fun, motivating experience. Her dedication to client success is reflected in her personalized approach and consistent positive feedback.',
        specialties: [
            'Strength Training',
            'Endurance Coaching',
            'Functional Fitness',
            'Nutrition Guidance',
            'Post-Rehab Training',
            'Weight Management'
        ],
        certifications: [
            'Certified Personal Trainer (NASM)',
            'Precision Nutrition Level 1',
            'CrossFit Level 1 Coach',
            'CPR/AED Certified'
        ],
        reviews: [
            {
                id: 1,
                name: 'Sarah M.',
                date: '2024-03-15',
                rating: 5,
                comment: 'Elena is amazing! She really knows how to push you while keeping workouts fun and safe.'
            },
            {
                id: 2,
                name: 'David P.',
                date: '2024-03-10',
                rating: 5,
                comment: 'Best trainer I\'ve ever worked with. She helped me achieve my goals faster than expected.'
            },
            {
                id: 3,
                name: 'Jessica L.',
                date: '2024-03-01',
                rating: 4,
                comment: 'Great experience! Elena is very knowledgeable and professional.'
            },
            {
                id: 4,
                name: 'Mark T.',
                date: '2024-02-28',
                rating: 5,
                comment: 'Elena\'s approach to fitness is exactly what I needed. Highly recommend!'
            },
            {
                id: 5,
                name: 'Sophia K.',
                date: '2024-02-20',
                rating: 5,
                comment: 'She really cares about her clients\' progress and well-being.'
            },
            {
                id: 6,
                name: 'Chris B.',
                date: '2024-02-15',
                rating: 4,
                comment: 'Professional, motivating, and results-driven. Great trainer!'
            }
        ]
    };

    const renderStars = (rating) => {
        return [...Array(5)].map((_, i) => (
            <Star
                key={i}
                className={`h-5 w-5 ${i < rating ? 'text-[#c53445] fill-current' : 'text-gray-300'}`}
            />
        ));
    };

    const renderReviewStars = (rating) => {
        return [...Array(5)].map((_, i) => (
            <Star
                key={i}
                className={`h-4 w-4 ${i < rating ? 'text-[#c53445] fill-current' : 'text-gray-300'}`}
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
                {/* Coach Profile Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                    {/* Coach Image */}
                    <div className="lg:col-span-1">
                        <div className="bg-gray-300 rounded-lg h-80 flex items-center justify-center">
                            <span className="text-gray-600 text-lg">Coach Photo</span>
                        </div>
                    </div>

                    {/* Coach Info */}
                    <div className="lg:col-span-2">
                        <h1 className="text-4xl font-bold text-gray-900 mb-4">
                            {trainer.name}
                        </h1>
                        <p className="text-xl text-gray-600 mb-6">
                            {trainer.tagline}
                        </p>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 mb-8">
                            <button className="bg-[#c53445] text-white px-8 py-3 rounded-lg font-medium hover:bg-[#b02e3d] transition-colors flex items-center justify-center">
                                <MessageCircle className="h-5 w-5 mr-2" />
                                Book Session
                            </button>
                            <button className="bg-gray-200 text-gray-800 px-8 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors flex items-center justify-center">
                                <MessageCircle className="h-5 w-5 mr-2" />
                                Chat
                            </button>
                        </div>
                    </div>
                </div>

                {/* About Section */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">About {trainer.name}</h2>
                    <p className="text-gray-600 leading-relaxed">{trainer.about}</p>
                </section>

                {/* Specialties Section */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Specialties</h2>
                    <div className="flex flex-wrap gap-3">
                        {trainer.specialties.map((specialty, index) => (
                            <div key={index} className="bg-gray-100 rounded-lg px-4 py-2">
                                <span className="text-gray-800 font-medium">{specialty}</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Certifications Section */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Certifications</h2>
                    <ul className="space-y-3">
                        {trainer.certifications.map((cert, index) => (
                            <li key={index} className="flex items-center">
                                <div className="w-2 h-2 bg-[#c53445] rounded-full mr-3"></div>
                                <span className="text-gray-800">{cert}</span>
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Client Reviews Section */}
                <section>
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Client Reviews</h2>

                    {/* Overall Rating */}
                    <div className="flex items-center mb-8">
                        <span className="text-4xl font-bold text-gray-900 mr-4">{trainer.rating}</span>
                        <div className="flex space-x-1 mr-4">
                            {renderStars(trainer.rating)}
                        </div>
                        <span className="text-gray-600">({trainer.reviewCount} reviews)</span>
                    </div>

                    {/* Review Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {trainer.reviews.map((review) => (
                            <div key={review.id} className="bg-white border border-gray-200 rounded-lg p-6">
                                <div className="flex items-center mb-4">
                                    <div className="w-10 h-10 bg-gray-300 rounded-full mr-3 flex items-center justify-center">
                                        <span className="text-gray-600 text-sm">{review.name.charAt(0)}</span>
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-gray-900">{review.name}</h4>
                                        <p className="text-sm text-gray-500">{review.date}</p>
                                    </div>
                                </div>
                                <div className="flex space-x-1 mb-3">
                                    {renderReviewStars(review.rating)}
                                </div>
                                <p className="text-gray-600 text-sm">{review.comment}</p>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default TrainerProfile;
