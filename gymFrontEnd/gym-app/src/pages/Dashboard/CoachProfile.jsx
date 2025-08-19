import { useState } from 'react';
import { toast } from 'react-toastify';

const CoachProfile = () => {
    const [profileData, setProfileData] = useState({
        fullName: 'Alex Thompson',
        email: 'alex.thompson@example.com',
        phone: '+1 (555) 123-4567',
        bio: 'Passionate fitness coach with over 10 years of experience, specializing in strength & conditioning and personalized nutrition plans. My goal is to empower clients to achieve sustainable health and fitness results through a balanced and holistic approach.',
        specialties: 'Strength Training, Nutrition Coaching, Weight Loss, Injury Prevention, Performance Enhancement',
        coachingApproach: 'I believe in a client-centered approach, focusing on building strong foundations, proper form, and fostering a positive mindset. Each program is tailored to individual needs, ensuring progress and long-term success.',
        experience: 'Certified Personal Trainer (NASM), Corrective Exercise Specialist (CES), Precision Nutrition Level 1 Coach. Previously worked as Head Coach at \'Peak Performance Gym\' (2018-2023) and Senior Trainer at \'Elite Fitness Studio\' (2014-2018).',
        availableHours: 'Monday-Friday: 9:00 AM - 6:00 PM, Saturday: 10:00 AM - 2:00 PM',
        acceptingNewClients: true
    });

    const handleSave = () => {
        toast.success('Profile updated successfully!');
    };

    const handleCancel = () => {
        toast.info('Changes discarded');
    };

    const handleInputChange = (field, value) => {
        setProfileData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
            </div>

            {/* Profile Overview Section */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Profile Overview</h2>
                <p className="text-gray-600 mb-6">Manage your basic profile information.</p>

                {/* Profile Photo */}
                <div className="mb-6">
                    <div className="flex items-center space-x-4">
                        <div className="w-20 h-20 bg-gray-300 rounded-full flex items-center justify-center">
                            <i className="fas fa-user text-gray-600 text-2xl"></i>
                        </div>
                        <div>
                            <button className="text-[#c53445] hover:text-[#b02e3d] font-medium flex items-center space-x-2">
                                <i className="fas fa-cloud-upload-alt"></i>
                                <span>Change Photo</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                        <input
                            type="text"
                            value={profileData.fullName}
                            onChange={(e) => handleInputChange('fullName', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                        <input
                            type="email"
                            value={profileData.email}
                            onChange={(e) => handleInputChange('email', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                        <input
                            type="tel"
                            value={profileData.phone}
                            onChange={(e) => handleInputChange('phone', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                        />
                    </div>
                </div>
            </div>

            {/* Professional Bio Section */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Professional Bio</h2>
                <p className="text-gray-600 mb-6">Tell clients about yourself and your coaching philosophy.</p>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Bio</label>
                    <textarea
                        value={profileData.bio}
                        onChange={(e) => handleInputChange('bio', e.target.value)}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent resize-none"
                    />
                </div>
            </div>

            {/* Specialties & Approach Section */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Specialties & Approach</h2>
                <p className="text-gray-600 mb-6">Highlight your areas of expertise and coaching methods.</p>

                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Specialties (comma-separated)</label>
                        <input
                            type="text"
                            value={profileData.specialties}
                            onChange={(e) => handleInputChange('specialties', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Your Coaching Approach</label>
                        <textarea
                            value={profileData.coachingApproach}
                            onChange={(e) => handleInputChange('coachingApproach', e.target.value)}
                            rows={4}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent resize-none"
                        />
                    </div>
                </div>
            </div>

            {/* Experience & Qualifications Section */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Experience & Qualifications</h2>
                <p className="text-gray-600 mb-6">Detail your work history and professional certifications.</p>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Work Experience & Certifications</label>
                    <textarea
                        value={profileData.experience}
                        onChange={(e) => handleInputChange('experience', e.target.value)}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent resize-none"
                    />
                </div>
            </div>

            {/* Availability Settings Section */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Availability Settings</h2>
                <p className="text-gray-600 mb-6">Manage your coaching availability and hours.</p>

                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Typical Available Hours</label>
                        <input
                            type="text"
                            value={profileData.availableHours}
                            onChange={(e) => handleInputChange('availableHours', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Accepting New Clients</label>
                        <p className="text-sm text-gray-600 mb-3">Toggle to appear available for new client inquiries.</p>
                        <div className="flex items-center">
                            <button
                                onClick={() => handleInputChange('acceptingNewClients', !profileData.acceptingNewClients)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${profileData.acceptingNewClients ? 'bg-[#c53445]' : 'bg-gray-200'
                                    }`}
                            >
                                <span
                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${profileData.acceptingNewClients ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                />
                            </button>
                            <span className="ml-3 text-sm text-gray-700">
                                {profileData.acceptingNewClients ? 'Yes' : 'No'}
                            </span>
                        </div>
                    </div>

                    {/* Weekly Schedule Overview */}
                    <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Weekly Schedule Overview</h3>
                        <div className="grid grid-cols-7 gap-2">
                            {[
                                { day: 'Mon', hours: '9 AM - 5 PM' },
                                { day: 'Tue', hours: '9 AM - 5 PM' },
                                { day: 'Wed', hours: '9 AM - 5 PM' },
                                { day: 'Thu', hours: '9 AM - 5 PM' },
                                { day: 'Fri', hours: '9 AM - 5 PM' },
                                { day: 'Sat', hours: '10 AM - 2 PM' },
                                { day: 'Sun', hours: 'Closed' }
                            ].map((schedule, index) => (
                                <div key={index} className="text-center p-3 border border-gray-200 rounded-lg">
                                    <div className="font-medium text-gray-900">{schedule.day}</div>
                                    <div className="text-sm text-gray-600">{schedule.hours}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4">
                <button
                    onClick={handleCancel}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                >
                    Cancel
                </button>
                <button
                    onClick={handleSave}
                    className="px-6 py-2 bg-[#c53445] text-white rounded-lg font-medium hover:bg-[#b02e3d] transition-colors"
                >
                    Save Changes
                </button>
            </div>
        </div>
    );
};

export default CoachProfile;
