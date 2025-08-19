import { useState } from 'react';
import { toast } from 'react-toastify';

const ClientProfile = () => {
    const [personalInfo, setPersonalInfo] = useState({
        name: 'John Doe',
        email: 'john.doe@example.com',
        phone: '+1 (555) 123-4567'
    });
    const [passwordInfo, setPasswordInfo] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const bookings = [
        {
            id: 1,
            trainer: 'Sarah Johnson',
            service: 'Personal Training',
            dateTime: 'July 25, 2024 at 10:00 AM',
            status: 'Confirmed'
        },
        {
            id: 2,
            trainer: 'Mark Davis',
            service: 'Yoga Class',
            dateTime: 'July 28, 2024 at 02:00 PM',
            status: 'Pending'
        },
        {
            id: 3,
            trainer: 'Emily White',
            service: 'Nutrition Consultation',
            dateTime: 'August 01, 2024 at 09:00 AM',
            status: 'Confirmed'
        },
        {
            id: 4,
            trainer: 'Chris Brown',
            service: 'Group Fitness',
            dateTime: 'August 05, 2024 at 06:00 PM',
            status: 'Pending'
        },
        {
            id: 5,
            trainer: 'Laura Green',
            service: 'Meditation Session',
            dateTime: 'August 08, 2024 at 04:00 PM',
            status: 'Confirmed'
        }
    ];

    const handlePersonalInfoUpdate = (e) => {
        e.preventDefault();
        toast.success('Personal information updated successfully!');
    };

    const handlePasswordUpdate = (e) => {
        e.preventDefault();
        if (passwordInfo.newPassword !== passwordInfo.confirmPassword) {
            toast.error('New passwords do not match!');
            return;
        }
        toast.success('Password updated successfully!');
        setPasswordInfo({
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
        });
    };

    const handleDeleteAccount = () => {
        if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            toast.info('Account deletion requested. Please contact support.');
        }
    };

    const getStatusColor = (status) => {
        return status === 'Confirmed'
            ? 'bg-green-100 text-green-800'
            : 'bg-gray-100 text-gray-800';
    };

    return (
        <div className="space-y-8">
            {/* Greeting */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">
                    Good morning, Sarah M!
                </h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column */}
                <div className="space-y-6">
                    {/* Membership Status Card */}
                    <div className="bg-blue-50 rounded-lg p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">Membership Status</h2>
                        <div className="space-y-3">
                            <div>
                                <p className="text-2xl font-bold text-gray-900">Premium Fitness</p>
                                <p className="text-gray-600">Expires: July 31, 2024</p>
                            </div>
                            <div className="flex items-center space-x-2">
                                <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                                    Expiring in 15 days
                                </span>
                            </div>
                            <p className="text-gray-500 text-sm">Action required: Membership expiring soon!</p>
                            <button className="bg-[#c53445] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#b02e3d] transition-colors">
                                Manage Subscription
                            </button>
                        </div>
                    </div>

                    {/* Upcoming Bookings */}
                    <div className="bg-white rounded-lg shadow-sm border p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">Upcoming Bookings</h2>
                        <div className="space-y-3">
                            {bookings.map((booking) => (
                                <div key={booking.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                                    <div className="flex-1">
                                        <p className="font-medium text-gray-900">{booking.trainer}</p>
                                        <p className="text-sm text-gray-600">{booking.service}</p>
                                        <p className="text-sm text-gray-500">{booking.dateTime}</p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                                        {booking.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <button className="mt-4 w-full border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
                            View All Bookings
                        </button>
                    </div>
                </div>

                {/* Right Column - Profile Settings */}
                <div className="space-y-6">
                    <div className="bg-white rounded-lg shadow-sm border p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-2">Profile Settings</h2>
                        <p className="text-gray-600 mb-6">Manage your personal information and account settings.</p>

                        {/* Profile Photo */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-900 mb-3">Profile Photo</label>
                            <div className="flex items-center space-x-4">
                                <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
                                    <i className="fas fa-user text-gray-600 text-xl"></i>
                                </div>
                                <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-2">
                                    <i className="fas fa-cloud-upload-alt"></i>
                                    <span>Upload New Photo</span>
                                </button>
                            </div>
                        </div>

                        {/* Personal Information */}
                        <div className="mb-6">
                            <h3 className="text-md font-medium text-gray-900 mb-4">Personal Information</h3>
                            <form onSubmit={handlePersonalInfoUpdate} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                    <input
                                        type="text"
                                        value={personalInfo.name}
                                        onChange={(e) => setPersonalInfo({ ...personalInfo, name: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                    <input
                                        type="email"
                                        value={personalInfo.email}
                                        onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                    <input
                                        type="tel"
                                        value={personalInfo.phone}
                                        onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="bg-[#c53445] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#b02e3d] transition-colors"
                                >
                                    Update Personal Info
                                </button>
                            </form>
                        </div>

                        {/* Password Management */}
                        <div className="mb-6">
                            <h3 className="text-md font-medium text-gray-900 mb-4">Password Management</h3>
                            <form onSubmit={handlePasswordUpdate} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                                    <input
                                        type="password"
                                        value={passwordInfo.currentPassword}
                                        onChange={(e) => setPasswordInfo({ ...passwordInfo, currentPassword: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                                    <input
                                        type="password"
                                        value={passwordInfo.newPassword}
                                        onChange={(e) => setPasswordInfo({ ...passwordInfo, newPassword: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                                    <input
                                        type="password"
                                        value={passwordInfo.confirmPassword}
                                        onChange={(e) => setPasswordInfo({ ...passwordInfo, confirmPassword: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="bg-[#c53445] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#b02e3d] transition-colors"
                                >
                                    Update Password
                                </button>
                            </form>
                        </div>

                        {/* Account Management */}
                        <div>
                            <h3 className="text-md font-medium text-gray-900 mb-4">Account Management</h3>
                            <button
                                onClick={handleDeleteAccount}
                                className="bg-red-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors"
                            >
                                Delete Account
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClientProfile;
