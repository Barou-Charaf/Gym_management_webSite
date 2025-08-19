const AdminBookingsOverview = () => {
    const summary = [
        { label: 'Total Bookings', value: 5 },
        { label: 'Confirmed', value: 3 },
        { label: 'Pending', value: 1 },
    ];
    const bookings = [
        { id: 8020, client: 'Alice Johnson', coach: 'Coach Emily', service: 'Personal Training', date: '2024-07-20', time: '10:00 AM', status: 'Pending' },
        { id: 8021, client: 'Bob Williams', coach: 'Coach David', service: 'Nutrition Consulting', date: '2024-07-20', time: '02:30 PM', status: 'Confirmed' },
        { id: 8022, client: 'Charlie Brown', coach: 'Coach Sarah', service: 'Group Fitness', date: '2024-07-21', time: '04:00 PM', status: 'Confirmed' },
        { id: 8023, client: 'Diana Prince', coach: 'Coach Sarah', service: 'Pilates Class', date: '2024-07-22', time: '09:30 AM', status: 'Rescheduled' },
        { id: 8025, client: 'Eve Adams', coach: 'Coach David', service: 'Weight Management', date: '2024-07-23', time: '11:00 AM', status: 'Confirmed' },
    ];
    const statusClass = (s) => s === 'Confirmed' ? 'bg-green-100 text-green-800' : s === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800';
    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Booking Overview</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {summary.map(s => (
                    <div key={s.label} className="bg-white border rounded-lg p-4">
                        <p className="text-sm text-gray-600">{s.label}</p>
                        <p className="text-2xl font-bold">{s.value}</p>
                    </div>
                ))}
            </div>

            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking#</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Client Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Coach</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Service</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {bookings.map(b => (
                                <tr key={b.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 text-sm text-gray-700">{b.id}</td>
                                    <td className="px-6 py-4 text-sm text-gray-900">{b.client}</td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{b.coach}</td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{b.service}</td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{b.date}</td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{b.time}</td>
                                    <td className="px-6 py-4"><span className={`px-3 py-1 rounded-full text-xs font-medium ${statusClass(b.status)}`}>{b.status}</span></td>
                                    <td className="px-6 py-4 text-right text-sm">
                                        <button className="px-3 py-1 border rounded hover:bg-gray-50">View</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminBookingsOverview;
