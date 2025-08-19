# 🏋️‍♂️ Gym Management System - Updated API Documentation

## 🎯 **NEW FEATURES IMPLEMENTED**

### ✅ **Email Notifications**
- **Beautiful welcome emails** for new clients and coaches
- **Professional templates** with gym branding
- **Automatic credential delivery** via email

### ✅ **Enhanced Client & Coach Creation**
- **Required gymId** for both clients and coaches
- **Automatic membership creation** for clients (price: 100, duration: 1 month)
- **Email notifications** with login credentials

### ✅ **Advanced Booking System**
- **Client booking requests** to coaches
- **Coach acceptance/rejection** workflow
- **Real-time status tracking**
- **Role-based access control**

---

## 📧 **EMAIL NOTIFICATIONS**

### **Client Welcome Email**
When an admin creates a client, they automatically receive a beautiful welcome email with:
- Login credentials (email + password)
- Gym features and benefits
- Security reminders
- Professional gym branding

### **Coach Welcome Email**
When an admin creates a coach, they automatically receive a welcome email with:
- Login credentials (email + password)
- Gym assignment information
- Coach dashboard features
- Professional gym branding

---

## 👤 **CLIENT MANAGEMENT**

### **Create Client (Admin Only)**
**POST** `/admins/clients`

**Content-Type:** `multipart/form-data` or `application/json`

**Required Fields:**
- `gymId` (Long): **Required** - Gym ID where client will be registered
- `firstName` (String): Client's first name
- `lastName` (String): Client's last name
- `email` (String): Client's email address
- `phoneNumber` (String): Client's phone number

**Optional Fields:**
- `bio` (String): Client's bio/description
- `password` (String): Client's password (auto-generated if not provided)
- `profileImage` or `profilePicture` (File): Profile picture

**Example Request (FormData):**
```bash
curl -X POST http://localhost:8080/admins/clients \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "gymId=1" \
  -F "firstName=John" \
  -F "lastName=Doe" \
  -F "email=john.doe@example.com" \
  -F "phoneNumber=+1234567890" \
  -F "profileImage=@photo.jpg"
```

**Example Request (JSON):**
```json
{
  "gymId": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phoneNumber": "+1234567890",
  "bio": "New gym member"
}
```

**Response:**
```json
{
  "id": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "membership": {
    "id": 1,
    "startDate": "2024-01-15",
    "endDate": "2024-02-15",
    "type": "monthly",
    "price": 100.0
  },
  "gym": {
    "id": 1,
    "name": "Gym Name"
  }
}
```

---

## 💪 **COACH MANAGEMENT**

### **Create Coach (Admin Only)**
**POST** `/admins/coaches`

**Content-Type:** `multipart/form-data` or `application/json`

**Required Fields:**
- `gymId` (Long): **Required** - Gym ID where coach will be assigned
- `firstName` (String): Coach's first name
- `lastName` (String): Coach's last name
- `email` (String): Coach's email address
- `phoneNumber` (String): Coach's phone number

**Optional Fields:**
- `bio` (String): Coach's bio/description
- `specialties` (String): Coach's specialties (comma-separated)
- `certifications` (String): Coach's certifications (comma-separated)
- `services` (String): Services offered (comma-separated)
- `acceptNewClients` (Boolean): Whether accepting new clients (default: true)
- `active` (Boolean): Whether coach is active (default: true)
- `password` (String): Coach's password (auto-generated if not provided)
- `profileImage` or `profilePicture` (File): Profile picture

**Example Request (JSON):**
```json
{
  "gymId": 1,
  "firstName": "Sarah",
  "lastName": "Johnson",
  "email": "sarah.johnson@example.com",
  "phoneNumber": "+1234567890",
  "specialties": "Weight Training, Cardio, Yoga",
  "certifications": "NASM, ACE",
  "services": "Personal Training, Group Classes",
  "acceptNewClients": true
}
```

---

## 📅 **BOOKING SYSTEM**

### **Client Requests Booking**
**POST** `/bookings/request`

**Authentication:** Client login required

**Request Body:**
```json
{
  "coachId": 1,
  "serviceDateTime": "2024-01-20T14:00:00"
}
```

**Response:**
```json
{
  "id": 1,
  "client": {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe"
  },
  "coach": {
    "id": 1,
    "firstName": "Sarah",
    "lastName": "Johnson"
  },
  "serviceDateTime": "2024-01-20T14:00:00",
  "status": "PENDING",
  "createdAt": "2024-01-15T10:30:00"
}
```

### **Coach Gets Pending Bookings**
**GET** `/bookings/coach/pending`

**Authentication:** Coach login required

**Response:**
```json
[
  {
    "id": 1,
    "client": {
      "id": 1,
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@example.com"
    },
    "serviceDateTime": "2024-01-20T14:00:00",
    "status": "PENDING",
    "createdAt": "2024-01-15T10:30:00"
  }
]
```

### **Coach Accepts Booking**
**PUT** `/bookings/{id}/accept`

**Authentication:** Coach login required

**Request Body (Optional):**
```json
{
  "notes": "Looking forward to our session!"
}
```

**Response:**
```json
{
  "id": 1,
  "status": "ACCEPTED",
  "notes": "Looking forward to our session!",
  "updatedAt": "2024-01-15T11:00:00"
}
```

### **Coach Rejects Booking**
**PUT** `/bookings/{id}/reject`

**Authentication:** Coach login required

**Request Body (Optional):**
```json
{
  "notes": "Sorry, I'm not available at that time."
}
```

### **Coach Completes Booking**
**PUT** `/bookings/{id}/complete`

**Authentication:** Coach login required

### **Client Gets Their Bookings**
**GET** `/bookings/client/all`

**Authentication:** Client login required

### **Client Cancels Booking**
**PUT** `/bookings/{id}/cancel`

**Authentication:** Client login required

---

## 📊 **BOOKING STATUSES**

- **PENDING**: Initial state when client requests booking
- **ACCEPTED**: Coach has accepted the booking
- **REJECTED**: Coach has rejected the booking
- **CANCELLED**: Client has cancelled the booking
- **COMPLETED**: Coach has marked the session as completed

---

## 🔐 **AUTHENTICATION**

### **Login**
**POST** `/auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## 🎯 **WORKFLOW EXAMPLES**

### **Complete Booking Flow:**

1. **Client requests booking:**
   ```bash
   POST /bookings/request
   {
     "coachId": 1,
     "serviceDateTime": "2024-01-20T14:00:00"
   }
   ```

2. **Coach sees pending booking:**
   ```bash
   GET /bookings/coach/pending
   ```

3. **Coach accepts booking:**
   ```bash
   PUT /bookings/1/accept
   {
     "notes": "Great! See you then."
   }
   ```

4. **Client checks their bookings:**
   ```bash
   GET /bookings/client/all
   ```

5. **Coach completes session:**
   ```bash
   PUT /bookings/1/complete
   ```

---

## 🚀 **ALL AVAILABLE ENDPOINTS**

### **Authentication**
- `POST /auth/login` - User login
- `GET /auth/ping` - Health check

### **Admin Management**
- `GET /admins` - Get all admins
- `GET /admins/{id}` - Get admin by ID
- `POST /admins/clients` - Create client (multipart/JSON)
- `DELETE /admins/clients/{id}` - Delete client
- `POST /admins/coaches` - Create coach (multipart/JSON)
- `DELETE /admins/coaches/{id}` - Delete coach
- `GET /admins/clients/search` - Search clients
- `GET /admins/coaches/search` - Search coaches
- `GET /admins/search` - Search all users

### **Client Management**
- `GET /clients` - Get all clients (ADMIN)
- `GET /clients/{id}` - Get client by ID
- `GET /clients/me` - Get current user profile
- `POST /clients` - Create client (multipart/JSON)
- `PUT /clients/{id}` - Update client
- `PUT /clients/{id}/password` - Change password
- `DELETE /clients/{id}` - Delete client (ADMIN)

### **Coach Management**
- `GET /coaches` - Get all coaches
- `GET /coaches/{id}` - Get coach by ID
- `GET /coaches/search` - Search coaches
- `POST /coaches` - Create coach (multipart/JSON)
- `PUT /coaches/{id}` - Update coach
- `PUT /coaches/{id}/password` - Change password
- `DELETE /coaches/{id}` - Delete coach (ADMIN)

### **Booking System**
- `GET /bookings` - Get all bookings (ADMIN)
- `GET /bookings/{id}` - Get booking by ID (ADMIN)
- `POST /bookings` - Create booking (ADMIN)
- `DELETE /bookings/{id}` - Delete booking (ADMIN)
- `POST /bookings/request` - Client requests booking
- `GET /bookings/coach/pending` - Coach gets pending bookings
- `GET /bookings/coach/all` - Coach gets all bookings
- `PUT /bookings/{id}/accept` - Coach accepts booking
- `PUT /bookings/{id}/reject` - Coach rejects booking
- `PUT /bookings/{id}/complete` - Coach completes booking
- `GET /bookings/client/all` - Client gets their bookings
- `PUT /bookings/{id}/cancel` - Client cancels booking

### **Other Features**
- `GET /products` - Get all products
- `GET /equipments` - Get all equipment
- `GET /attendances` - Get all attendance (ADMIN)
- `GET /announcements` - Get all announcements
- `GET /notifications/me` - Get user notifications
- `GET /api/test-email` - Test email functionality

---

## 🎉 **SUMMARY OF ENHANCEMENTS**

✅ **Email Notifications**: Beautiful welcome emails for clients and coaches  
✅ **Gym Assignment**: Required gymId for both clients and coaches  
✅ **Automatic Membership**: Clients get 1-month membership with fixed price  
✅ **Booking Workflow**: Complete coach-client booking system  
✅ **Role-Based Access**: Proper authentication and authorization  
✅ **Professional Templates**: Beautiful email templates with gym branding  
✅ **Status Tracking**: Real-time booking status management  
✅ **Error Handling**: Comprehensive error handling and validation  

All endpoints are now **fully functional** and ready for production use! 🚀
