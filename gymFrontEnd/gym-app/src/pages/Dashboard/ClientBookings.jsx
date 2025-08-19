import { useState } from 'react';
import { toast } from 'react-toastify';

const ClientBookings = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedFilter, setSelectedFilter] = useState('All');

    const bookings = [
        {
            id: 1,
            trainer: 'Alex Johnson',
            dateTime: '2024-07-20 10:00 AM',
            status: 'Confirmed'
        },
        {
            id: 2,
            trainer: 'Maria Rodriguez',
            dateTime: '2024-07-21 02:30 PM',
            status: 'Pending'
        },
        {
            id: 3,
            trainer: 'David Lee',
            dateTime: '2024-07-22 09:00 AM',
            status: 'Confirmed'
        },
        {
            id: 4,
            trainer: 'Sophia Chen',
            dateTime: '2024-07-23 04:00 PM',
            status: 'Cancelled'
        },
        {
            id: 5,
            trainer: 'Michael Brown',
            dateTime: '2024-07-24 11:30 AM',
            status: 'Confirmed'
        },
        {
            id: 6,
            trainer: 'Sarah Davis',
            dateTime: '2024-07-25 01:00 PM',
            status: 'Pending'
        },
        {
            id: 7,
            trainer: 'Chris Evans',
            dateTime: '2024-07-26 10:00 AM',
            status: 'Confirmed'
        },
        {
            id: 8,
            trainer: 'Jessica Taylor',
            dateTime: '2024-07-27 03:00 PM',
            status: 'Confirmed'
        }
    ];

    const handleCancel = (bookingId) => {
        if (window.confirm('Are you sure you want to cancel this booking?')) {
            toast.success('Booking cancelled successfully!');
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
            <div>
                <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
                <p className="text-gray-600 mt-2">Upcoming & Past Sessions</p>
                <p className="text-gray-500 text-sm">Manage your fitness bookings effortlessly.</p>
            </div>

            {/* Bookings Table */}
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Trainer
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date/Time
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
                                            {booking.trainer}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">
                                            {booking.dateTime}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                                            {booking.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex space-x-3">
                                            <button
                                                onClick={() => handleCancel(booking.id)}
                                                className="text-[#c53445] hover:text-[#b02e3d] transition-colors"
                                            >
                                                Cancel
                                            </button>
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

            {/* Pagination */}
            <div className="flex justify-center">
                <nav className="flex items-center space-x-2">
                    <button
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        &lt; Previous
                    </button>

                    {[1, 2, 3].map((page) => (
                        <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`px-3 py-2 text-sm font-medium rounded-md ${currentPage === page
                                    ? 'bg-[#c53445] text-white'
                                    : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
                                }`}
                        >
                            {page}
                        </button>
                    ))}

                    <button
                        onClick={() => setCurrentPage(Math.min(3, currentPage + 1))}
                        disabled={currentPage === 3}
                        className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Next &gt;
                    </button>
                </nav>
            </div>
        </div>
    );
};

export default ClientBookings;
