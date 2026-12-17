import Footer from '../../components/Layout/Footer';
import DetailImage from '../../components/Details/DetailImage';
import '../../components/Details/details.css';
import { API_BASE_URL } from '../../config.js';
import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Star, MessageCircle, Calendar, ArrowLeft, ArrowUpRight, Award } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { coachApi, bookingApi, chatApi } from '../../services/api';
import { toast } from '../../utils/notifications.js';
import Header from '../../components/Layout/Header';

const TrainerProfile = () => {
    const { trainerId } = useParams();
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const signedIn = isAuthenticated();

    const [coach, setCoach] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [myReview, setMyReview] = useState(null);
    const [loading, setLoading] = useState(true);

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

    const fetchCoachData = useCallback(async () => {
        try {
            setLoading(true);
            const response = await coachApi.getCoachById(trainerId);
            setCoach(response.data);

            // Fetch user's review for this coach if authenticated
            if (signedIn && user?.role === 'client') {
                try {
                    const reviewResponse = await coachApi.getMyReviewForCoach(trainerId);
                    setMyReview(reviewResponse.data);
                } catch {
                    // No review exists yet
                    setMyReview(null);
                }
            }
        } catch (error) {
            console.error('Error fetching coach data:', error);
            toast.error(error, { title: 'Failed to load trainer profile' });
        } finally {
            setLoading(false);
        }
    }, [trainerId, signedIn, user?.role]);

    const fetchReviews = useCallback(async () => {
        try {
            const response = await coachApi.getCoachReviews(trainerId);
            setReviews(response.data || []);
        } catch (error) {
            console.error('Error fetching reviews:', error);
            console.error('Error details:', error.response?.data);
            console.error('Error status:', error.response?.status);
            // Don't show error toast for reviews as they should be public
            setReviews([]);
        }
    }, [trainerId]);

    useEffect(() => {
        setCoach(null);
        setMyReview(null);
        fetchCoachData();
        fetchReviews();
    }, [fetchCoachData, fetchReviews]);

    const handleBookingClick = () => {
        if (!isAuthenticated() || user?.role !== 'client') {
            setShowLoginModal(true);
            return;
        }
        setShowBookingModal(true);
    };

    const handleChatClick = () => {
        if (!isAuthenticated() || user?.role !== 'client') {
            setShowLoginModal(true);
            return;
        }
        setShowChatModal(true);
    };

    const handleReviewClick = () => {
        if (!isAuthenticated() || user?.role !== 'client') {
            setShowLoginModal(true);
            return;
        }

        // If updating existing review, populate form with current data
        if (myReview) {
            setReviewForm({
                rating: myReview.rating,
                comment: myReview.comment
            });
        } else {
            // Reset form for new review
            setReviewForm({
                rating: 5,
                comment: ''
            });
        }

        setShowReviewModal(true);
    };

    const handleBookingSubmit = async (e) => {
        e.preventDefault();
        try {
            await bookingApi.requestBooking({
                coachId: parseInt(trainerId),
                requestedDateTime: bookingForm.requestedDateTime, // Backend expects requestedDateTime
                sessionType: bookingForm.sessionType,
                durationMinutes: bookingForm.durationMinutes,
                notes: bookingForm.notes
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
            console.error('Error submitting booking:', error);
            toast.error(error.response?.data?.error || 'Failed to send booking request');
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
            toast.error(error, { title: 'Failed to send message' });
        }
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        try {
            if (myReview) {
                await coachApi.updateReview(myReview.id, {
                    coachId: parseInt(trainerId),
                    rating: reviewForm.rating,
                    comment: reviewForm.comment
                });
                toast.success('Review updated successfully!');
            } else {
                await coachApi.createReview({
                    coachId: parseInt(trainerId),
                    rating: reviewForm.rating,
                    comment: reviewForm.comment
                });
                toast.success('Review added successfully!');
            }
            setShowReviewModal(false);
            setReviewForm({ rating: 5, comment: '' });
            fetchReviews();
            fetchCoachData(); // Refresh coach data to update average rating
        } catch (error) {
            console.error('Error submitting review:', error);
            toast.error(error, { title: 'Failed to submit review' });
        }
    };

    const renderStars = (rating) => {
        const numRating = parseFloat(rating) || 0;
        return [...Array(5)].map((_, i) => (
            <Star
                key={i}
                className={`h-5 w-5 ${i < Math.floor(numRating) ? 'text-yellow-400 fill-current' : i < numRating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
            />
        ));
    };

    const renderReviewStars = (rating) => {
        return [...Array(5)].map((_, i) => (
            <button type="button" key={i} aria-label={`Rate ${i + 1} out of 5`} aria-pressed={rating === i + 1} onClick={() => setReviewForm({ ...reviewForm, rating: i + 1 })}>
                <Star aria-hidden="true" className={`h-6 w-6 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
            </button>
        ));
    };

    const getImageUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        if (url.startsWith('/uploads/')) {
            return `${API_BASE_URL}${url}`;
        }
        return `${API_BASE_URL}/uploads/profile-pictures/${url}`;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#c53445] mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading trainer profile...</p>
                </div>
            </div>
        );
    }

    if (!coach) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">Trainer Not Found</h1>
                    <Link to="/trainers" className="text-[#c53445] hover:text-[#b02e3d]">
                        Back to Trainers
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="sg-detail min-h-screen">
            {/* Header */}
            <Header />

            <main>
                <div className="detail-container detail-toolbar"><Link to="/trainers" className="detail-back"><ArrowLeft size={15} aria-hidden="true" />Back to trainers</Link><span className="detail-small">YOUR GOALS. HUMAN SUPPORT.</span></div>
                <section className="detail-coach-hero" aria-labelledby="coach-title">
                    <div className="detail-container detail-coach-grid">
                        <div className="detail-coach-photo"><DetailImage src={getImageUrl(coach.profilePictureUrl)} alt={`${coach.firstName} ${coach.lastName}`} />
                            {coach.lastName?.includes('(Demo)') && <span className="detail-image-label">DEMO PROFILE</span>}
                        </div>
                        <div className="detail-coach-summary">
                            <p className="detail-eyebrow">MEET YOUR TRAINER</p>
                            <h1 id="coach-title">{coach.firstName}<br />{coach.lastName?.replace('(Demo)', '').trim()}</h1>
                            <p className="detail-coach-specialty">{coach.specialties || 'Personal coaching'}</p>
                            <div className="detail-coach-facts"><span><Star size={16} aria-hidden="true" />{reviews.length ? `${Number(coach.averageRating || 0).toFixed(1)} · ${reviews.length} reviews` : 'No reviews yet'}</span><span className={`detail-stock ${coach.acceptNewClients ? 'is-available' : ''}`}>{coach.acceptNewClients ? 'Accepting new clients' : 'Not accepting new clients'}</span></div>
                            <p className="detail-coach-intro">A little guidance for your next chapter. Explore this trainer’s approach and find the support that fits your goals.</p>
                            <div className="detail-coach-actions"><button className="detail-button" onClick={handleBookingClick} disabled={!coach.acceptNewClients}><Calendar size={16} aria-hidden="true" />Book a session<ArrowUpRight size={16} aria-hidden="true" /></button><button className="detail-button detail-button-light" onClick={handleChatClick}><MessageCircle size={16} aria-hidden="true" />Send a message</button></div>
                            {coach.lastName?.includes('(Demo)') && <p className="detail-demo-note">Fictional profile for demonstrating the platform.</p>}
                        </div>
                    </div>
                </section>
                <section className="detail-container detail-coach-about" aria-labelledby="about-heading">
                    <div><p className="detail-eyebrow">THE PERSON BEHIND THE PROGRESS</p><h2 id="about-heading">Get to know {coach.firstName}.</h2><p className="detail-bio">{coach.bio || 'This trainer hasn’t added a biography yet. Send a message to learn more about their approach.'}</p>
                        <h3 className="detail-subheading">Training focus</h3><div className="detail-tags">{coach.specialties ? coach.specialties.split(',').filter(Boolean).map((item, i) => <span key={i}>{item.trim()}</span>) : <p className="detail-small">Specialties have not been listed yet.</p>}</div>
                    </div>
                    <aside className="detail-credentials"><Award size={25} strokeWidth={1.4} aria-hidden="true" /><h3>Experience & credentials</h3>
                        {coach.certifications ? <ul>{coach.certifications.split(',').filter(Boolean).map((cert, i) => <li key={i}>{cert.trim()}</li>)}</ul> : <p>Certifications have not been listed on this profile.</p>}
                        {coach.services && <><h4>Services offered</h4><ul>{coach.services.split(',').filter(Boolean).map((service, i) => <li key={i}>{service.trim()}</li>)}</ul></>}
                        <button className="detail-back" onClick={handleChatClick}>Ask about your goals<ArrowUpRight size={15} aria-hidden="true" /></button>
                    </aside>
                </section>

            {/* Reviews Section */}
            <section className="detail-reviews">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="detail-section-heading">
                        <h2 className="text-2xl font-bold text-gray-900">Client Reviews</h2>
                        <button
                            onClick={handleReviewClick}
                            className="detail-button detail-button-outline"
                        >
                            <Star className="h-4 w-4" />
                            <span>{myReview ? 'Update Review' : 'Add Review'}</span>
                        </button>
                    </div>

                    {reviews.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {reviews.map((review) => (
                                <div key={review.id} className="detail-review-card">
                                    {/* Reviewer Profile and Info */}
                                    <div className="flex items-start space-x-4 mb-4">
                                        <div className="w-12 h-12 bg-gray-300 rounded-full overflow-hidden flex-shrink-0">
                                            {review.reviewer?.profilePictureUrl ? (
                                                <img
                                                    src={getImageUrl(review.reviewer.profilePictureUrl)}
                                                    alt={`${review.reviewer.firstName} ${review.reviewer.lastName}`}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        e.target.style.display = 'none';
                                                        e.target.nextSibling.style.display = 'flex';
                                                    }}
                                                />
                                            ) : null}
                                            <div
                                                className="hidden w-full h-full items-center justify-center text-gray-600 text-sm font-bold"
                                                style={{ display: review.reviewer?.profilePictureUrl ? 'none' : 'flex' }}
                                            >
                                                {review.reviewer?.firstName?.[0]}{review.reviewer?.lastName?.[0]}
                                            </div>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-semibold text-gray-900 text-sm">
                                                {review.reviewer?.firstName} {review.reviewer?.lastName}
                                            </h4>
                                            <p className="text-gray-500 text-xs">
                                                {formatDate(review.createdAt)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Star Rating */}
                                    <div className="flex items-center space-x-1 mb-3">
                                        {renderStars(review.rating)}
                                    </div>

                                    {/* Review Text */}
                                    <p className="text-gray-700 text-sm leading-relaxed">{review.comment}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="detail-review-empty">
                            <p className="text-gray-500 text-lg">No reviews yet. Be the first to review this trainer!</p>
                        </div>
                    )}
                </div>
            </section>

            </main>
            <Footer />

            {/* Login Modal */}
            {showLoginModal && (
                <div className="detail-modal fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Login Required</h3>
                        <p className="text-gray-600 mb-6">
                            {!isAuthenticated()
                                ? "You need to be logged in as a client to perform this action."
                                : "You need to be logged in as a client to perform this action. Please log in with a client account."
                            }
                        </p>
                        <div className="flex space-x-4">
                            <button
                                onClick={() => {
                                    setShowLoginModal(false);
                                    navigate('/login');
                                }}
                                className="flex-1 bg-[#c53445] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#b02e3d] transition-colors"
                            >
                                {!isAuthenticated() ? "Login" : "Switch to Client Account"}
                            </button>
                            <button
                                onClick={() => setShowLoginModal(false)}
                                className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-400 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Booking Modal */}
            {showBookingModal && (
                <div className="detail-modal fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Book a Session</h3>
                        <form onSubmit={handleBookingSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Date & Time
                                </label>
                                <input
                                    type="datetime-local"
                                    value={bookingForm.requestedDateTime}
                                    onChange={(e) => setBookingForm({ ...bookingForm, requestedDateTime: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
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
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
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
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                                >
                                    <option value={30}>30 minutes</option>
                                    <option value={60}>60 minutes</option>
                                    <option value={90}>90 minutes</option>
                                    <option value={120}>120 minutes</option>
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
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                                    placeholder="Any specific goals or requirements..."
                                />
                            </div>
                            <div className="flex space-x-4 pt-4">
                                <button
                                    type="submit"
                                    className="flex-1 bg-[#c53445] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#b02e3d] transition-colors"
                                >
                                    Book Session
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowBookingModal(false)}
                                    className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-400 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Chat Modal */}
            {showChatModal && (
                <div className="detail-modal fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Send Message</h3>
                        <form onSubmit={handleChatSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Message
                                </label>
                                <textarea
                                    value={chatForm.message}
                                    onChange={(e) => setChatForm({ message: e.target.value })}
                                    rows={4}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                                    placeholder="Type your message here..."
                                    required
                                />
                            </div>
                            <div className="flex space-x-4 pt-4">
                                <button
                                    type="submit"
                                    className="flex-1 bg-[#c53445] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#b02e3d] transition-colors"
                                >
                                    Send Message
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowChatModal(false)}
                                    className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-400 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Review Modal */}
            {showReviewModal && (
                <div className="detail-modal fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">
                            {myReview ? 'Update Review' : 'Add Review'}
                        </h3>
                        <form onSubmit={handleReviewSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Rating
                                </label>
                                <div className="flex space-x-1">
                                    {renderReviewStars(reviewForm.rating)}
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
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                                    placeholder="Share your experience with this trainer..."
                                    required
                                />
                            </div>
                            <div className="flex space-x-4 pt-4">
                                <button
                                    type="submit"
                                    className="flex-1 bg-[#c53445] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#b02e3d] transition-colors"
                                >
                                    {myReview ? 'Update Review' : 'Submit Review'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowReviewModal(false)}
                                    className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-400 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TrainerProfile;
