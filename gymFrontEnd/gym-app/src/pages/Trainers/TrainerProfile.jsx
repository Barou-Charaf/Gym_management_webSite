import { Link, useParams, useNavigate } from 'react-router-dom';
import { Star, MessageCircle, Calendar, Clock, MapPin } from 'lucide-react';
import { useState, useEffect } from 'react';
import { coachApi } from '../../services/coachApi';
import { bookingApi } from '../../services/bookingApi';
import { chatApi } from '../../services/chatApi';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const TrainerProfile = () => {
    const { trainerId } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();

    const [coach, setCoach] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [myReview, setMyReview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [reviewsLoading, setReviewsLoading] = useState(true);

    // Modal states
    const [showBookingModal, setShowBookingModal] = useState(false);
    const [showChatModal, setShowChatModal] = useState(false);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [showLoginModal, setShowLoginModal] = useState(false);

    // Form states
    const [bookingForm, setBookingForm] = useState({
        requestedDateTime: '',
        sessionType: 'Personal Training',
        durationMinutes: 60,
        notes: ''
    });

    const [chatForm, setChatForm] = useState({
        message: ''
    });

    const [reviewForm, setReviewForm] = useState({
        rating: 5,
        comment: ''
    });

    useEffect(() => {
        if (trainerId) {
            fetchCoachData();
            fetchReviews();
        }
    }, [trainerId, isAuthenticated]);

    const fetchCoachData = async () => {
        try {
            setLoading(true);
            console.log('Fetching coach data for ID:', trainerId);
            const response = await coachApi.getCoachById(trainerId);
            console.log('Coach response:', response);
            setCoach(response.data);
        } catch (error) {
            console.error('Error fetching coach:', error);
            toast.error('Failed to load coach profile');
        } finally {
            setLoading(false);
        }
    };

    const fetchReviews = async () => {
        try {
            setReviewsLoading(true);
            const [reviewsResponse, myReviewResponse] = await Promise.all([
                coachApi.getCoachReviews(trainerId),
                isAuthenticated() ? coachApi.getMyReviewForCoach(trainerId).catch(() => null) : Promise.resolve(null)
            ]);

            setReviews(reviewsResponse.data || []);
            setMyReview(myReviewResponse?.data || null);
        } catch (error) {
            console.error('Error fetching reviews:', error);
        } finally {
            setReviewsLoading(false);
        }
    };

    const handleBookingClick = () => {
        if (!isAuthenticated()) {
            setShowLoginModal(true);
            return;
        }
        setShowBookingModal(true);
    };

    const handleChatClick = () => {
        if (!isAuthenticated()) {
            setShowLoginModal(true);
            return;
        }
        setShowChatModal(true);
    };

    const handleReviewClick = () => {
        if (!isAuthenticated()) {
            setShowLoginModal(true);
            return;
        }
        setShowReviewModal(true);
    };

    const handleBookingSubmit = async (e) => {
        e.preventDefault();
        try {
            await bookingApi.requestBooking({
                coachId: parseInt(trainerId),
                ...bookingForm
            });
            toast.success('Booking request sent successfully!');
            setShowBookingModal(false);
            setBookingForm({
                requestedDateTime: '',
                sessionType: 'Personal Training',
                durationMinutes: 60,
                notes: ''
            });
        } catch (error) {
            console.error('Error creating booking:', error);
            toast.error(error.response?.data?.error || 'Failed to create booking');
        }
    };

    const handleChatSubmit = async (e) => {
        e.preventDefault();
        try {
            await chatApi.sendMessage({
                coachId: parseInt(trainerId),
                content: chatForm.message
            });
            toast.success('Message sent successfully!');
            setShowChatModal(false);
            setChatForm({ message: '' });
        } catch (error) {
            console.error('Error sending message:', error);
            toast.error(error.response?.data?.error || 'Failed to send message');
        }
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        try {
            if (myReview) {
                await coachApi.updateReview(myReview.id, reviewForm);
                toast.success('Review updated successfully!');
            } else {
                await coachApi.createReview({
                    coachId: parseInt(trainerId),
                    ...reviewForm
                });
                toast.success('Review submitted successfully!');
            }
            setShowReviewModal(false);
            setReviewForm({ rating: 5, comment: '' });
            fetchReviews(); // Refresh reviews
        } catch (error) {
            console.error('Error submitting review:', error);
            toast.error(error.response?.data?.error || 'Failed to submit review');
        }
    };

    const renderStars = (rating) => {
        const numRating = parseFloat(rating) || 0;
        return [...Array(5)].map((_, i) => (
            <Star
                key={i}
                className={`h-5 w-5 ${i < Math.floor(numRating) ? 'text-[#c53445] fill-current' : i < numRating ? 'text-[#c53445] fill-current' : 'text-gray-300'}`}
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

    const getImageUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        return `http://localhost:9090/uploads/profile-pictures/${url}`;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString();
    };

    console.log('TrainerProfile component rendering, trainerId:', trainerId, 'loading:', loading);

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#c53445] mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading coach profile...</p>
                </div>
            </div>
        );
    }

    if (!coach) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">Coach Not Found</h1>
                    <Link to="/trainers" className="text-[#c53445] hover:text-[#b02e3d]">
                        Back to Trainers
                    </Link>
                </div>
            </div>
        );
    }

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

            {/* Coach Profile */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Coach Info */}
                    <div className="lg:col-span-2">
                        {/* Coach Header */}
                        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
                            <div className="flex items-start space-x-6">
                                {/* Coach Image */}
                                <div className="w-32 h-32 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden">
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
                                    <span className="text-gray-600 text-2xl" style={{ display: coach.profilePictureUrl ? 'none' : 'flex' }}>
                                        {coach.firstName?.[0]}{coach.lastName?.[0]}
                                    </span>
                                </div>

                                {/* Coach Info */}
                                <div className="flex-1">
                                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                                        {coach.firstName} {coach.lastName}
                                    </h1>

                                    <div className="flex items-center mb-4">
                                        <div className="flex space-x-1 mr-3">
                                            {renderStars(coach.averageRating)}
                                        </div>
                                        <span className="text-gray-600">
                                            {coach.averageRating?.toFixed(1) || '0.0'} ({coach.totalRatings || 0} reviews)
                                        </span>
                                    </div>

                                    {coach.gym?.name && (
                                        <div className="flex items-center text-gray-600 mb-4">
                                            <MapPin className="h-4 w-4 mr-2" />
                                            {coach.gym.name}
                                        </div>
                                    )}

                                    <div className="flex space-x-4">
                                        <button
                                            onClick={handleBookingClick}
                                            className="bg-[#c53445] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#b02e3d] transition-colors flex items-center"
                                        >
                                            <Calendar className="h-4 w-4 mr-2" />
                                            Book Session
                                        </button>
                                        <button
                                            onClick={handleChatClick}
                                            className="border border-[#c53445] text-[#c53445] px-6 py-3 rounded-lg font-medium hover:bg-[#c53445] hover:text-white transition-colors flex items-center"
                                        >
                                            <MessageCircle className="h-4 w-4 mr-2" />
                                            Send Message
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* About */}
                        {coach.bio && (
                            <div className="bg-white rounded-lg shadow-md p-8 mb-8">
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">About</h2>
                                <p className="text-gray-700 leading-relaxed">{coach.bio}</p>
                            </div>
                        )}

                        {/* Specialties */}
                        {coach.specialties && (
                            <div className="bg-white rounded-lg shadow-md p-8 mb-8">
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">Specialties</h2>
                                <div className="flex flex-wrap gap-2">
                                    {coach.specialties.split(',').map((specialty, index) => (
                                        <span
                                            key={index}
                                            className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm"
                                        >
                                            {specialty.trim()}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Certifications */}
                        {coach.certifications && (
                            <div className="bg-white rounded-lg shadow-md p-8 mb-8">
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">Certifications</h2>
                                <ul className="space-y-2">
                                    {coach.certifications.split(',').map((cert, index) => (
                                        <li key={index} className="flex items-center text-gray-700">
                                            <Star className="h-4 w-4 text-[#c53445] mr-2" />
                                            {cert.trim()}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Services */}
                        {coach.services && (
                            <div className="bg-white rounded-lg shadow-md p-8 mb-8">
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">Services</h2>
                                <ul className="space-y-2">
                                    {coach.services.split(',').map((service, index) => (
                                        <li key={index} className="flex items-center text-gray-700">
                                            <Clock className="h-4 w-4 text-[#c53445] mr-2" />
                                            {service.trim()}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Reviews */}
                        <div className="bg-white rounded-lg shadow-md p-8">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-gray-900">Reviews</h2>
                                <button
                                    onClick={handleReviewClick}
                                    className="bg-[#c53445] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#b02e3d] transition-colors"
                                >
                                    {myReview ? 'Edit Review' : 'Add Review'}
                                </button>
                            </div>

                            {reviewsLoading ? (
                                <div className="flex justify-center py-8">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#c53445]"></div>
                                </div>
                            ) : reviews.length > 0 ? (
                                <div className="space-y-6">
                                    {reviews.map((review) => (
                                        <div key={review.id} className="border-b border-gray-200 pb-6 last:border-b-0">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center">
                                                    <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center mr-3">
                                                        <span className="text-gray-600 text-sm">
                                                            {review.reviewer?.firstName?.[0]}{review.reviewer?.lastName?.[0]}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900">
                                                            {review.reviewer?.firstName} {review.reviewer?.lastName}
                                                        </p>
                                                        <p className="text-sm text-gray-500">
                                                            {formatDate(review.createdAt)}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex space-x-1">
                                                    {renderReviewStars(review.rating)}
                                                </div>
                                            </div>
                                            {review.comment && (
                                                <p className="text-gray-700">{review.comment}</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 text-center py-8">No reviews yet. Be the first to review!</p>
                            )}
                        </div>
                    </div>

                    {/* Right Column - Quick Info */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Info</h3>

                            <div className="space-y-4">
                                <div>
                                    <p className="text-sm text-gray-600">Rating</p>
                                    <div className="flex items-center">
                                        <div className="flex space-x-1 mr-2">
                                            {renderStars(coach.averageRating)}
                                        </div>
                                        <span className="font-medium">
                                            {coach.averageRating?.toFixed(1) || '0.0'}
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-sm text-gray-600">Total Reviews</p>
                                    <p className="font-medium">{coach.totalRatings || 0}</p>
                                </div>

                                {coach.gym?.name && (
                                    <div>
                                        <p className="text-sm text-gray-600">Location</p>
                                        <p className="font-medium">{coach.gym.name}</p>
                                    </div>
                                )}

                                <div>
                                    <p className="text-sm text-gray-600">Accepting New Clients</p>
                                    <p className="font-medium">
                                        {coach.acceptNewClients ? 'Yes' : 'No'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-gray-600">Status</p>
                                    <p className="font-medium">
                                        {coach.active ? 'Active' : 'Inactive'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Booking Modal */}
            {showBookingModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="bg-white w-full max-w-md rounded-lg shadow-lg p-6">
                        <h3 className="text-lg font-semibold mb-4">Book a Session</h3>
                        <form onSubmit={handleBookingSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Date & Time
                                </label>
                                <input
                                    type="datetime-local"
                                    value={bookingForm.requestedDateTime}
                                    onChange={(e) => setBookingForm({ ...bookingForm, requestedDateTime: e.target.value })}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Session Type
                                </label>
                                <select
                                    value={bookingForm.sessionType}
                                    onChange={(e) => setBookingForm({ ...bookingForm, sessionType: e.target.value })}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                                >
                                    <option>Personal Training</option>
                                    <option>Group Class</option>
                                    <option>Nutrition Consultation</option>
                                    <option>Fitness Assessment</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Duration (minutes)
                                </label>
                                <select
                                    value={bookingForm.durationMinutes}
                                    onChange={(e) => setBookingForm({ ...bookingForm, durationMinutes: parseInt(e.target.value) })}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                                >
                                    <option value={30}>30 minutes</option>
                                    <option value={60}>1 hour</option>
                                    <option value={90}>1.5 hours</option>
                                    <option value={120}>2 hours</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Notes (Optional)
                                </label>
                                <textarea
                                    value={bookingForm.notes}
                                    onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                                    rows={3}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent resize-none"
                                    placeholder="Any specific goals or requirements..."
                                />
                            </div>
                            <div className="flex space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowBookingModal(false)}
                                    className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-[#c53445] text-white rounded-lg hover:bg-[#b02e3d]"
                                >
                                    Book Session
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Chat Modal */}
            {showChatModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="bg-white w-full max-w-md rounded-lg shadow-lg p-6">
                        <h3 className="text-lg font-semibold mb-4">Send Message</h3>
                        <form onSubmit={handleChatSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Message
                                </label>
                                <textarea
                                    value={chatForm.message}
                                    onChange={(e) => setChatForm({ ...chatForm, message: e.target.value })}
                                    rows={4}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent resize-none"
                                    placeholder="Type your message here..."
                                    required
                                />
                            </div>
                            <div className="flex space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowChatModal(false)}
                                    className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-[#c53445] text-white rounded-lg hover:bg-[#b02e3d]"
                                >
                                    Send Message
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Review Modal */}
            {showReviewModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="bg-white w-full max-w-md rounded-lg shadow-lg p-6">
                        <h3 className="text-lg font-semibold mb-4">
                            {myReview ? 'Edit Review' : 'Add Review'}
                        </h3>
                        <form onSubmit={handleReviewSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Rating
                                </label>
                                <div className="flex space-x-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                                            className="focus:outline-none"
                                        >
                                            <Star
                                                className={`h-6 w-6 ${star <= reviewForm.rating ? 'text-[#c53445] fill-current' : 'text-gray-300'}`}
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Comment
                                </label>
                                <textarea
                                    value={reviewForm.comment}
                                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                                    rows={4}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent resize-none"
                                    placeholder="Share your experience..."
                                    required
                                />
                            </div>
                            <div className="flex space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowReviewModal(false)}
                                    className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-[#c53445] text-white rounded-lg hover:bg-[#b02e3d]"
                                >
                                    {myReview ? 'Update Review' : 'Submit Review'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Login Modal */}
            {showLoginModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="bg-white w-full max-w-md rounded-lg shadow-lg p-6">
                        <h3 className="text-lg font-semibold mb-4">Login Required</h3>
                        <p className="text-gray-600 mb-6">
                            You need to be logged in to perform this action. Please log in to continue.
                        </p>
                        <div className="flex space-x-3">
                            <button
                                onClick={() => setShowLoginModal(false)}
                                className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    setShowLoginModal(false);
                                    navigate('/login');
                                }}
                                className="flex-1 px-4 py-2 bg-[#c53445] text-white rounded-lg hover:bg-[#b02e3d]"
                            >
                                Go to Login
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TrainerProfile;
