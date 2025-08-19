import { useState } from 'react';

const ClientNotifications = () => {
    const [selectedFilter, setSelectedFilter] = useState('All');

    const notifications = [
        {
            id: 1,
            title: 'Membership Renewal Reminder',
            description: 'Your Premium membership is set to expire on October 31, 2024. Renew now to continue enjoying all benefits.',
            timestamp: '2 hours ago',
            icon: 'fas fa-bell',
            isHighlighted: true,
            isUnread: true
        },
        {
            id: 2,
            title: 'New Workout Plan Available',
            description: 'Your trainer, Sarah, has uploaded a new personalized workout plan for the next 4 weeks. Check it out!',
            timestamp: 'Yesterday',
            icon: 'fas fa-calendar',
            isHighlighted: false,
            isUnread: true
        },
        {
            id: 3,
            title: 'Gym Holiday Hours',
            description: 'Please note our adjusted opening hours for the upcoming public holiday on November 10. We will be open from 9 AM to 5 PM.',
            timestamp: '3 days ago',
            icon: 'fas fa-calendar',
            isHighlighted: false,
            isUnread: false
        },
        {
            id: 4,
            title: 'Session Rescheduled',
            description: 'Your personal training session with John for Friday, Oct 25 has been rescheduled to Saturday, Oct 26 at 10:00 AM.',
            timestamp: 'Last week',
            icon: 'fas fa-calendar',
            isHighlighted: true,
            isUnread: false
        },
        {
            id: 5,
            title: 'Exclusive Offer: Referral Bonus',
            description: 'Refer a friend to join our gym and get a 20% discount on your next month\'s membership! Limited time offer.',
            timestamp: '2 weeks ago',
            icon: 'fas fa-info-circle',
            isHighlighted: false,
            isUnread: false
        },
        {
            id: 6,
            title: 'New Spin Class Added!',
            description: 'Exciting news! We\'ve added a new high-intensity spin class every Tuesday at 7 PM. Book your spot now!',
            timestamp: '3 weeks ago',
            icon: 'fas fa-calendar',
            isHighlighted: false,
            isUnread: false
        }
    ];

    const filteredNotifications = selectedFilter === 'All'
        ? notifications
        : notifications.filter(notification =>
            selectedFilter === 'Unread' ? notification.isUnread : true
        );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>

                {/* Filter Buttons */}
                <div className="flex space-x-2">
                    <button
                        onClick={() => setSelectedFilter('All')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedFilter === 'All'
                                ? 'bg-[#c53445] text-white'
                                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                            }`}
                    >
                        All
                    </button>
                    <button
                        onClick={() => setSelectedFilter('Unread')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedFilter === 'Unread'
                                ? 'bg-[#c53445] text-white'
                                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                            }`}
                    >
                        Unread
                    </button>
                </div>
            </div>

            {/* Notifications List */}
            <div className="space-y-4">
                {filteredNotifications.map((notification) => (
                    <div
                        key={notification.id}
                        className={`bg-white rounded-lg shadow-sm border p-6 ${notification.isHighlighted ? 'border-[#c53445]' : 'border-gray-200'
                            } ${notification.isUnread ? 'bg-blue-50' : ''}`}
                    >
                        <div className="flex items-start space-x-4">
                            {/* Icon */}
                            <div className="flex-shrink-0">
                                <div className="w-10 h-10 bg-[#c53445] rounded-full flex items-center justify-center">
                                    <i className={`${notification.icon} text-white text-sm`}></i>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                            {notification.title}
                                        </h3>
                                        <p className="text-gray-600 mb-3 leading-relaxed">
                                            {notification.description}
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            {notification.timestamp}
                                        </p>
                                    </div>

                                    {/* Unread indicator */}
                                    {notification.isUnread && (
                                        <div className="w-3 h-3 bg-[#c53445] rounded-full ml-4"></div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {filteredNotifications.length === 0 && (
                <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i className="fas fa-bell text-gray-400 text-xl"></i>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
                    <p className="text-gray-500">
                        {selectedFilter === 'Unread'
                            ? 'You\'re all caught up! No unread notifications.'
                            : 'You don\'t have any notifications yet.'
                        }
                    </p>
                </div>
            )}
        </div>
    );
};

export default ClientNotifications;
