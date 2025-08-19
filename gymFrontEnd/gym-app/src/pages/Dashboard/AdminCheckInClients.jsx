const AdminCheckInClients = () => {
    const client = {
        name: 'Alice Johnson',
        bio: 'Dedicated weightlifting enthusiast, attends morning sessions.',
        since: 'Mar 10, 2023',
        email: 'alice.johnson@example.com',
        gyms: 'Main Gym, Downtown Branch',
        status: 'Active',
    };

    const history = [
        { date: '2024-06-15', time: '09:00 AM', gym: 'Main Gym', coach: 'Coach Mark', type: 'Spin Class', status: 'Present' },
        { date: '2024-06-12', time: '06:30 PM', gym: 'Downtown Branch', coach: 'Coach David', type: 'Strength Training', status: 'Present' },
        { date: '2024-06-10', time: '08:00 AM', gym: 'Main Gym', coach: 'Coach Jane', type: 'Yoga Flow', status: 'Present' },
        { date: '2024-06-08', time: '07:00 PM', gym: 'Suburban Gym', coach: 'Coach David', type: 'Zumba Class', status: 'Missed' },
        { date: '2024-06-05', time: '10:30 AM', gym: 'Main Gym', coach: 'Coach Sarah', type: 'Pilates', status: 'Present' },
    ];

    const attendancePill = (status) => {
        if (status === 'Present') return 'bg-blue-100 text-blue-800';
        if (status === 'Missed') return 'bg-yellow-100 text-yellow-800';
        return 'bg-gray-100 text-gray-800';
    };

    return (
        <div className="space-y-6">
            {/* Header Card: Search & Filters */}
            <div className="bg-white border rounded-lg p-6">
                <h2 className="text-sm font-bold text-gray-900 mb-2">Client Details & Check-in</h2>
                <p className="text-xs text-gray-500 mb-4">View client profile and manage attendance.</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="relative">
                        <input
                            placeholder="Search by ID or Name"
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                        />
                    </div>
                    <div>
                        <select className="w-full px-3 py-2 border rounded-lg">
                            <option>Select Gym...</option>
                            <option>Main Gym</option>
                            <option>Downtown Branch</option>
                        </select>
                    </div>
                    <div className="flex items-center space-x-2">
                        <button className="px-4 py-2 border rounded-lg text-gray-700 hover:bg-gray-50">Search</button>
                        <button className="px-4 py-2 border rounded-lg text-gray-700 hover:bg-gray-50">Clear Filters</button>
                    </div>
                </div>

                {/* Selected Client Row */}
                <div className="mt-4 flex items-center justify-between bg-gray-50 border rounded-lg p-4">
                    <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                            <i className="fas fa-user text-gray-600"></i>
                        </div>
                        <div>
                            <p className="font-medium text-gray-900">{client.name}</p>
                            <p className="text-xs text-gray-600">{client.bio}</p>
                            <div className="flex items-center space-x-2 mt-2">
                                <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-800">{client.status}</span>
                                <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-700">Member since: {client.since}</span>
                            </div>
                            <p className="text-xs text-[#c53445] mt-2">Email: {client.email}</p>
                            <p className="text-xs text-gray-600">Gym: {client.gyms}</p>
                        </div>
                    </div>
                    <button className="px-4 py-2 bg-[#c53445] text-white rounded-lg hover:bg-[#b02e3d]">Add New Attendance</button>
                </div>
            </div>

            {/* Attendance History */}
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div className="p-4">
                    <h3 className="text-sm font-bold text-gray-900">Attendance History</h3>
                    <p className="text-xs text-gray-500">Detailed log of all client check-ins.</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gym</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Coach</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {history.map((item, idx) => (
                                <tr key={idx} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 text-sm text-gray-700">{item.date}</td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{item.time}</td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{item.gym}</td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{item.coach}</td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{item.type}</td>
                                    <td className="px-6 py-4"><span className={`px-3 py-1 rounded-full text-xs font-medium ${attendancePill(item.status)}`}>{item.status}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminCheckInClients;
