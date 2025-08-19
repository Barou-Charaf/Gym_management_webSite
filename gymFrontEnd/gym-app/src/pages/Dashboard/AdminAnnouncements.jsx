const AdminAnnouncements = () => {
    const announcements = [
        { id: 1, title: 'System Maintenance Scheduled for June 15', date: '2024-06-10', status: 'Published' },
        { id: 2, title: 'New Feature: Enhanced Reporting Tools Now Live', date: '2024-06-08', status: 'Published' },
        { id: 3, title: 'Upcoming Webinar: Maximizing Your Dashboard Analytics', date: '2024-06-05', status: 'Draft' },
        { id: 4, title: 'Policy Update: New Data Privacy Guidelines', date: '2024-06-01', status: 'Published' },
        { id: 5, title: 'Partnership Announcement: Strategic Collaboration with Tech Solutions Inc.', date: '2024-05-28', status: 'Archived' },
        { id: 6, title: 'Security Alert: Important Updates to User Authentication', date: '2024-05-25', status: 'Published' },
    ];
    const statusClass = (s) => s === 'Published' ? 'bg-blue-100 text-blue-800' : s === 'Draft' ? 'bg-gray-100 text-gray-800' : 'bg-red-100 text-red-800';
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
                <button className="px-4 py-2 bg-[#c53445] text-white rounded hover:bg-[#b02e3d]">Create Announcement</button>
            </div>
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {announcements.map(a => (
                            <tr key={a.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 text-sm text-gray-900">{a.title}</td>
                                <td className="px-6 py-4 text-sm text-gray-700">{a.date}</td>
                                <td className="px-6 py-4"><span className={`px-3 py-1 rounded-full text-xs font-medium ${statusClass(a.status)}`}>{a.status}</span></td>
                                <td className="px-6 py-4 text-right text-sm text-gray-700">
                                    <button className="px-3 py-1 border rounded hover:bg-gray-50 mr-2">Edit</button>
                                    <button className="px-3 py-1 border rounded hover:bg-gray-50">More</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="flex justify-end space-x-2">
                <button className="px-3 py-1 border rounded">Previous</button>
                <button className="px-3 py-1 border rounded bg-[#c53445] text-white">1</button>
                <button className="px-3 py-1 border rounded">2</button>
                <button className="px-3 py-1 border rounded">3</button>
                <button className="px-3 py-1 border rounded">Next</button>
            </div>
        </div>
    );
};

export default AdminAnnouncements;
