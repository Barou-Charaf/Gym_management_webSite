import { useState } from 'react';

const AdminManageCoaches = () => {
    const [search, setSearch] = useState('');
    const coaches = [
        { id: 1, name: 'Alice Johnson', email: 'alice.j@example.com', specialty: 'Fitness Coaching', location: 'New York, USA', status: 'Active', joined: '2023-01-15' },
        { id: 2, name: 'Bob Smith', email: 'bob.s@example.com', specialty: 'Nutrition Guidance', location: 'London, UK', status: 'Inactive', joined: '2022-11-20' },
        { id: 3, name: 'Charlie Brown', email: 'charlie.b@example.com', specialty: 'Mindfulness & Wellness', location: 'Sydney, AUS', status: 'Active', joined: '2023-03-01' },
        { id: 4, name: 'Diana Prince', email: 'diana.p@example.com', specialty: 'Strength Training', location: 'Los Angeles, USA', status: 'Active', joined: '2023-02-28' },
        { id: 5, name: 'Eve Adams', email: 'eve.a@example.com', specialty: 'Yoga & Flexibility', location: 'Berlin, GER', status: 'Inactive', joined: '2022-09-10' },
    ];
    const statusClass = (s) => s === 'Active' ? 'bg-gray-100 text-gray-800' : 'bg-gray-100 text-gray-500';
    const filtered = coaches.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">Manage Coaches</h1>
                <div className="flex items-center space-x-2">
                    <button className="px-4 py-2 bg-[#c53445] text-white rounded hover:bg-[#b02e3d]">Add New Coach</button>
                    <div className="relative">
                        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search coaches..." className="w-72 pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#c53445]" />
                        <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                    </div>
                    <button className="px-3 py-2 border rounded hover:bg-gray-50">Filter Status</button>
                </div>
            </div>

            {/* Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white border rounded-lg p-4">
                    <p className="text-sm text-gray-600">Total Coaches</p>
                    <p className="text-2xl font-bold">9</p>
                </div>
                <div className="bg-white border rounded-lg p-4">
                    <p className="text-sm text-gray-600">Active Coaches</p>
                    <p className="text-2xl font-bold">6</p>
                </div>
                <div className="bg-white border rounded-lg p-4">
                    <p className="text-sm text-gray-600">New This Month</p>
                    <p className="text-2xl font-bold">3</p>
                </div>
                <div className="bg-white border rounded-lg p-4">
                    <p className="text-sm text-gray-600">Locations Covered</p>
                    <p className="text-2xl font-bold">7</p>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Specialty</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date Joined</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filtered.map(c => (
                                <tr key={c.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{c.name}</td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{c.email}</td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{c.specialty}</td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{c.location}</td>
                                    <td className="px-6 py-4"><span className={`px-3 py-1 rounded-full text-xs font-medium ${statusClass(c.status)}`}>{c.status}</span></td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{c.joined}</td>
                                    <td className="px-6 py-4 text-sm">
                                        <div className="flex space-x-3 text-[#c53445]">
                                            <button title="Edit"><i className="fas fa-pen"></i></button>
                                            <button title="Delete" className="text-red-600"><i className="fas fa-trash"></i></button>
                                        </div>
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

export default AdminManageCoaches;
