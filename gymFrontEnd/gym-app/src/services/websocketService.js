import io from 'socket.io-client';

class WebSocketService {
    constructor() {
        this.socket = null;
        this.isConnected = false;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
    }

    connect(token) {
        if (this.socket && this.isConnected) {
            return;
        }

        try {
            this.socket = io('http://localhost:9090', {
                auth: {
                    token: token
                },
                transports: ['websocket', 'polling']
            });

            this.socket.on('connect', () => {
                console.log('WebSocket connected');
                this.isConnected = true;
                this.reconnectAttempts = 0;
            });

            this.socket.on('disconnect', () => {
                console.log('WebSocket disconnected');
                this.isConnected = false;
            });

            this.socket.on('connect_error', (error) => {
                console.error('WebSocket connection error:', error);
                this.isConnected = false;

                if (this.reconnectAttempts < this.maxReconnectAttempts) {
                    this.reconnectAttempts++;
                    setTimeout(() => {
                        this.connect(token);
                    }, 1000 * this.reconnectAttempts);
                }
            });

            // Handle authentication errors
            this.socket.on('auth_error', (error) => {
                console.error('WebSocket authentication error:', error);
                this.disconnect();
            });

        } catch (error) {
            console.error('Failed to create WebSocket connection:', error);
        }
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            this.isConnected = false;
        }
    }

    // Send a message to the server
    emit(event, data) {
        if (this.socket && this.isConnected) {
            this.socket.emit(event, data);
        } else {
            console.warn('WebSocket not connected');
        }
    }

    // Listen for events from the server
    on(event, callback) {
        if (this.socket) {
            this.socket.on(event, callback);
        }
    }

    // Remove event listener
    off(event, callback) {
        if (this.socket) {
            this.socket.off(event, callback);
        }
    }

    // Join a room/channel
    joinRoom(room) {
        this.emit('join_room', { room });
    }

    // Leave a room/channel
    leaveRoom(room) {
        this.emit('leave_room', { room });
    }

    // Send chat message
    sendChatMessage(message) {
        this.emit('chat_message', message);
    }

    // Listen for chat messages
    onChatMessage(callback) {
        this.on('chat_message', callback);
    }

    // Listen for notifications
    onNotification(callback) {
        this.on('notification', callback);
    }

    // Listen for booking updates
    onBookingUpdate(callback) {
        this.on('booking_update', callback);
    }

    // Listen for attendance updates
    onAttendanceUpdate(callback) {
        this.on('attendance_update', callback);
    }

    // Get connection status
    getConnectionStatus() {
        return this.isConnected;
    }
}

// Create a singleton instance
const websocketService = new WebSocketService();

export default websocketService;
