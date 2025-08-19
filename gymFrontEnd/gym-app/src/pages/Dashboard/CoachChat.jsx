import { useState } from 'react';

const CoachChat = () => {
    const [selectedChat, setSelectedChat] = useState('john-doe');
    const [message, setMessage] = useState('');
    const [selectedFilter, setSelectedFilter] = useState('All');

    const conversations = [
        {
            id: 'john-doe',
            name: 'John Doe (Client)',
            lastMessage: 'Looking forward to our next session!',
            avatar: '/avatars/john-doe.jpg',
            isOnline: true,
            isUnread: true
        },
        {
            id: 'nutrition-advice',
            name: 'Nutrition Advice',
            lastMessage: 'Reminder about your meal plan update',
            avatar: '/avatars/nutrition.jpg',
            isOnline: false,
            isUnread: false
        },
        {
            id: 'gym-announcements',
            name: 'Gym Announcements',
            lastMessage: 'New class schedule is out!',
            avatar: '/avatars/announcements.jpg',
            isOnline: false,
            isUnread: false
        }
    ];

    const messages = [
        {
            id: 1,
            sender: 'john-doe',
            content: 'Hi there! Just wanted to check in on your progress this week. How are you feeling after our last session?',
            timestamp: 'Today',
            isOutgoing: false
        },
        {
            id: 2,
            sender: 'user',
            content: 'Hi John! I\'m feeling great, thanks! The new routine is really challenging but I\'m enjoying it.',
            timestamp: 'Today',
            isOutgoing: true
        },
        {
            id: 3,
            sender: 'john-doe',
            content: 'That\'s fantastic to hear! Remember to focus on your form, especially during deadlifts. We can review it in our next call.',
            timestamp: 'Today',
            isOutgoing: false
        },
        {
            id: 4,
            sender: 'user',
            content: 'Got it! I\'ve been watching the video you sent. Speaking of which, is it okay if I switch our Thursday morning session to Friday afternoon this week? Something came up.',
            timestamp: 'Today',
            isOutgoing: true
        },
        {
            id: 5,
            sender: 'john-doe',
            content: 'Let me quickly check my schedule. Friday afternoon should be fine, I have an opening around 3 PM. Does that work for you?',
            timestamp: 'Today',
            isOutgoing: false
        },
        {
            id: 6,
            sender: 'user',
            content: 'Yes, 3 PM on Friday works perfectly! Thank you so much for being flexible, John. Really appreciate it.',
            timestamp: 'Today',
            isOutgoing: true
        },
        {
            id: 7,
            sender: 'john-doe',
            content: 'Good morning! Just a reminder about our session tomorrow. Don\'t forget to hydrate well today.',
            timestamp: 'Yesterday',
            isOutgoing: false
        },
        {
            id: 8,
            sender: 'user',
            content: 'Thanks for the reminder, John! Already drinking my water.',
            timestamp: 'Yesterday',
            isOutgoing: true
        }
    ];

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (message.trim()) {
            // TODO: Implement send message logic
            console.log('Sending message:', message);
            setMessage('');
        }
    };

    const selectedConversation = conversations.find(conv => conv.id === selectedChat);

    return (
        <div className="h-full flex">
            {/* Conversations List */}
            <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
                {/* Header */}
                <div className="p-4 border-b border-gray-200">
                    <h1 className="text-xl font-bold text-gray-900 mb-4">Messages</h1>

                    {/* Search */}
                    <div className="relative mb-4">
                        <input
                            type="text"
                            placeholder="Search chats..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                        />
                        <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                    </div>

                    {/* Filters */}
                    <div className="flex space-x-2">
                        <button
                            onClick={() => setSelectedFilter('All')}
                            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${selectedFilter === 'All'
                                    ? 'bg-gray-100 text-gray-900'
                                    : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setSelectedFilter('Unread')}
                            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${selectedFilter === 'Unread'
                                    ? 'bg-gray-100 text-gray-900'
                                    : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            Unread
                        </button>
                        <button
                            onClick={() => setSelectedFilter('Archived')}
                            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${selectedFilter === 'Archived'
                                    ? 'bg-gray-100 text-gray-900'
                                    : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            Archived
                        </button>
                    </div>
                </div>

                {/* Conversations */}
                <div className="flex-1 overflow-y-auto">
                    {conversations.map((conversation) => (
                        <div
                            key={conversation.id}
                            onClick={() => setSelectedChat(conversation.id)}
                            className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${selectedChat === conversation.id ? 'bg-[#c53445] bg-opacity-10' : ''
                                }`}
                        >
                            <div className="flex items-center space-x-3">
                                <div className="relative">
                                    <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                                        <i className="fas fa-user text-gray-600"></i>
                                    </div>
                                    {conversation.isOnline && (
                                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-medium text-gray-900 truncate">
                                            {conversation.name}
                                        </h3>
                                        {conversation.isUnread && (
                                            <div className="w-2 h-2 bg-[#c53445] rounded-full"></div>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-500 truncate">
                                        {conversation.lastMessage}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Chat Window */}
            <div className="flex-1 flex flex-col bg-gray-50">
                {selectedConversation ? (
                    <>
                        {/* Chat Header */}
                        <div className="bg-white border-b border-gray-200 p-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div className="relative">
                                        <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                                            <i className="fas fa-user text-gray-600"></i>
                                        </div>
                                        {selectedConversation.isOnline && (
                                            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                                        )}
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-semibold text-gray-900">
                                            {selectedConversation.name}
                                        </h2>
                                        {selectedConversation.isOnline && (
                                            <p className="text-sm text-green-600">Online</p>
                                        )}
                                    </div>
                                </div>
                                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                                    <i className="fas fa-user text-gray-600"></i>
                                </div>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`flex ${msg.isOutgoing ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${msg.isOutgoing
                                                ? 'bg-[#c53445] text-white'
                                                : 'bg-white text-gray-900 border border-gray-200'
                                            }`}
                                    >
                                        <p className="text-sm">{msg.content}</p>
                                    </div>
                                </div>
                            ))}

                            {/* Typing indicator */}
                            <div className="flex justify-start">
                                <div className="bg-white border border-gray-200 rounded-lg px-4 py-2">
                                    <p className="text-sm text-gray-500">••• Client is typing...</p>
                                </div>
                            </div>
                        </div>

                        {/* Message Input */}
                        <div className="bg-white border-t border-gray-200 p-4">
                            <form onSubmit={handleSendMessage} className="flex space-x-3">
                                <button
                                    type="button"
                                    className="text-gray-400 hover:text-gray-600"
                                    title="Attach file"
                                >
                                    <i className="fas fa-paperclip"></i>
                                </button>
                                <input
                                    type="text"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Type your message here..."
                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#c53445] focus:border-transparent"
                                />
                                <button
                                    type="submit"
                                    className="bg-[#c53445] text-white px-4 py-2 rounded-lg hover:bg-[#b02e3d] transition-colors"
                                >
                                    <i className="fas fa-paper-plane"></i>
                                </button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <i className="fas fa-comments text-gray-400 text-xl"></i>
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Select a conversation</h3>
                            <p className="text-gray-500">Choose a chat to start messaging</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CoachChat;
