import { useState } from 'react';
import { toast } from 'react-toastify';

const CoachClients = () => {
    const [searchTerm, setSearchTerm] = useState('');

    const clients = [
        {
            id: 1,
            name: 'Jane Doe',
            email: 'jane.doe@example.com',
            phone: '+1 (555) 123-4567',
            membershipStatus: 'Active',
            sessionStatus: 'Active',
            avatar: '/avatars/jane-doe.jpg'
        },
        {
            id: 2,
            name: 'John Smith',
            email: 'john.smith@example.com',
            phone: '+1 (555) 987-6543',
            membershipStatus: 'Expired',
            sessionStatus: 'Expired',
            avatar: '/avatars/john-smith.jpg'
        },
        {
            id: 3,
            name: 'Alice Johnson',
            email: 'alice.j@example.com',
            phone: '+1 (555) 234-5678',
            membershipStatus: 'Active',
            sessionStatus: 'Expired',
            avatar: '/avatars/alice-johnson.jpg'
        },
        {
            id: 4,
            name: 'Bob Williams',
            email: 'bob.w@example.com',
            phone: '+1 (555) 345-6789',
            membershipStatus: 'Active',
            sessionStatus: 'Active',
            avatar: '/avatars/bob-williams.jpg'
        },
        {
            id: 5,
            name: 'Charlie Brown',
            email: 'charlie.b@example.com',
            phone: '+1 (555) 456-7890',
            membershipStatus: 'Expired',
            sessionStatus: 'Active',
            avatar: '/avatars/charlie-brown.jpg'
        },
        {
            id: 6,
            name: 'Diana Prince',
            email: 'diana.p@example.com',
            phone: '+1 (555) 567-8901',
            membershipStatus: 'Active',
            sessionStatus: 'Active',
            avatar: '/avatars/diana-prince.jpg'
        }
    ];

    const handleMessage = (clientId) => {
        toast.info(`Opening chat with ${clients.find(c => c.id === clientId)?.name}`);
    };

    const handleDelete = (clientId) => {
        if (window.confirm('Are you sure you want to remove this client?')) {
            toast.success('Client removed successfully');
        }
    };

    const getStatusColor = (status) => {
        return status === 'Active'
            ? 'bg-[#c53445] text-white'
            : 'bg-red-100 text-red-800';
    };

    const filteredClients = clients.filter(client =>
        client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">All Clients</h1>
                    <p className="text-gray-600 mt-2">Manage your client profiles and sessions.</p>
                </div>

                {/* Search */}
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search clients..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                    />
                    <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                </div>
            </div>

            {/* Clients Table */}
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Profile
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Contact
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Membership Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Session Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredClients.map((client) => (
                                <tr key={client.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                                            <i className="fas fa-user text-gray-600"></i>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">
                                            {client.name}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">{client.email}</div>
                                        <div className="text-sm text-gray-500">{client.phone}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(client.membershipStatus)}`}>
                                            {client.membershipStatus}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(client.sessionStatus)}`}>
                                            {client.sessionStatus}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex space-x-3">
                                            <button
                                                onClick={() => handleMessage(client.id)}
                                                className="text-[#c53445] hover:text-[#b02e3d] transition-colors"
                                                title="Send Message"
                                            >
                                                <i className="fas fa-comment"></i>
                                            </button>
                                            <button
                                                onClick={() => handleDelete(client.id)}
                                                className="text-red-600 hover:text-red-800 transition-colors"
                                                title="Delete Client"
                                            >
                                                <i className="fas fa-trash"></i>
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
            {filteredClients.length === 0 && (
                <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i className="fas fa-users text-gray-400 text-xl"></i>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No clients found</h3>
                    <p className="text-gray-500">
                        {searchTerm ? 'Try adjusting your search terms.' : 'You don\'t have any clients yet.'}
                    </p>
                </div>
            )}
        </div>
    );
};

export default CoachClients;
