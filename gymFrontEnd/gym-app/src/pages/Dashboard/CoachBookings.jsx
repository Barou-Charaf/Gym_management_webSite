import { useState } from 'react';
import { toast } from 'react-toastify';

const CoachBookings = () => {
    const [selectedFilter, setSelectedFilter] = useState('All');

    const bookings = [
        {
            id: 1,
            clientName: 'Jane Doe',
            service: 'Personal Training',
            dateTime: '2024-07-20 10:00 AM',
            status: 'Confirmed',
            duration: '60 min'
        },
        {
            id: 2,
            clientName: 'John Smith',
            service: 'Strength Training',
            dateTime: '2024-07-20 02:30 PM',
            status: 'Pending',
            duration: '45 min'
        },
        {
            id: 3,
            clientName: 'Alice Johnson',
            service: 'Nutrition Consultation',
            dateTime: '2024-07-21 09:00 AM',
            status: 'Confirmed',
            duration: '30 min'
        },
        {
            id: 4,
            clientName: 'Bob Williams',
            service: 'Group Fitness',
            dateTime: '2024-07-21 04:00 PM',
            status: 'Cancelled',
            duration: '60 min'
        },
        {
            id: 5,
            clientName: 'Charlie Brown',
            service: 'Personal Training',
            dateTime: '2024-07-22 11:30 AM',
            status: 'Confirmed',
            duration: '60 min'
        }
    ];

    const handleAccept = (bookingId) => {
        toast.success('Booking accepted successfully!');
    };

    const handleDecline = (bookingId) => {
        if (window.confirm('Are you sure you want to decline this booking?')) {
            toast.success('Booking declined');
        }
    };

    const handleReschedule = (bookingId) => {
        toast.info('Reschedule functionality coming soon!');
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Confirmed':
                return 'bg-green-100 text-green-800';
            case 'Pending':
                return 'bg-yellow-100 text-yellow-800';
            case 'Cancelled':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const filteredBookings = selectedFilter === 'All'
        ? bookings
        : bookings.filter(booking => booking.status.toLowerCase() === selectedFilter.toLowerCase());

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
                    <p className="text-gray-600 mt-2">Manage your coaching sessions and appointments.</p>
                </div>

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
                        onClick={() => setSelectedFilter('Pending')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedFilter === 'Pending'
                                ? 'bg-[#c53445] text-white'
                                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                            }`}
                    >
                        Pending
                    </button>
                    <button
                        onClick={() => setSelectedFilter('Confirmed')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedFilter === 'Confirmed'
                                ? 'bg-[#c53445] text-white'
                                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                            }`}
                    >
                        Confirmed
                    </button>
                </div>
            </div>

            {/* Bookings Table */}
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Client
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Service
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date/Time
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Duration
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredBookings.map((booking) => (
                                <tr key={booking.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">
                                            {booking.clientName}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">
                                            {booking.service}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">
                                            {booking.dateTime}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">
                                            {booking.duration}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                                            {booking.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex space-x-3">
                                            {booking.status === 'Pending' && (
                                                <>
                                                    <button
                                                        onClick={() => handleAccept(booking.id)}
                                                        className="text-green-600 hover:text-green-800 transition-colors"
                                                    >
                                                        Accept
                                                    </button>
                                                    <button
                                                        onClick={() => handleDecline(booking.id)}
                                                        className="text-red-600 hover:text-red-800 transition-colors"
                                                    >
                                                        Decline
                                                    </button>
                                                </>
                                            )}
                                            <button
                                                onClick={() => handleReschedule(booking.id)}
                                                className="text-[#c53445] hover:text-[#b02e3d] transition-colors"
                                            >
                                                Reschedule
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Empty State */}
            {filteredBookings.length === 0 && (
                <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i className="fas fa-calendar text-gray-400 text-xl"></i>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
                    <p className="text-gray-500">
                        {selectedFilter === 'All'
                            ? 'You don\'t have any bookings yet.'
                            : `No ${selectedFilter.toLowerCase()} bookings found.`
                        }
                    </p>
                </div>
            )}
        </div>
    );
};

export default CoachBookings;
