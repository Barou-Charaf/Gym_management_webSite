import { useState } from 'react';

const AdminManageClients = () => {
    const [search, setSearch] = useState('');
    const clients = [
        { id: 1, name: 'Alice Johnson', email: 'alice@example.com', status: 'Active', last: '2 days ago' },
        { id: 2, name: 'Bob Smith', email: 'bob@example.com', status: 'Expired', last: '1 week ago' },
        { id: 3, name: 'Charlie Brown', email: 'charlie@example.com', status: 'Active', last: 'Today' },
        { id: 4, name: 'Diana Prince', email: 'diana@example.com', status: 'Pending', last: '3 days ago' },
        { id: 5, name: 'Eve Adams', email: 'eve@example.com', status: 'Active', last: 'Yesterday' },
    ];

    const statusClass = (s) => s === 'Active' ? 'bg-green-100 text-green-800' : s === 'Expired' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800';
    const filtered = clients.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">Manage Clients</h1>
                <div className="relative">
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search clients..." className="w-72 pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#c53445]" />
                    <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                </div>
                <button className="ml-4 px-4 py-2 bg-[#c53445] text-white rounded hover:bg-[#b02e3d]">Add Client</button>
            </div>

            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Client Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subscription Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Activity</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filtered.map(c => (
                                <tr key={c.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{c.name}</td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{c.email}</td>
                                    <td className="px-6 py-4"><span className={`px-3 py-1 rounded-full text-xs font-medium ${statusClass(c.status)}`}>{c.status}</span></td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{c.last}</td>
                                    <td className="px-6 py-4 text-sm">
                                        <div className="flex space-x-3 text-[#c53445]">
                                            <button title="Edit"><i className="fas fa-pen"></i></button>
                                            <button title="Delete" className="text-red-600"><i className="fas fa-trash"></i></button>
                                            <button title="View Subscription" className="text-gray-700 hover:text-[#c53445]">View Subscription</button>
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

export default AdminManageClients;
