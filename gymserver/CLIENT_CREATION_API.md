# Client Creation API Documentation

## Overview
The admin endpoints for creating clients have been modified to automatically create a membership when a client is created. The membership will have a fixed price of 100 and will be valid for one month from the creation date.

## Endpoints

### 1. Create Client with Form Data (Multipart)
**POST** `/admins/clients`

**Content-Type:** `multipart/form-data`

**Required Parameters:**
- `gymId` (Long): The ID of the gym where the client will be registered
- `firstName` (String): Client's first name
- `lastName` (String): Client's last name
- `email` (String): Client's email address
- `phoneNumber` (String): Client's phone number

**Optional Parameters:**
- `bio` (String): Client's bio/description
- `password` (String): Client's password (if not provided, will be auto-generated)
- `profileImage` or `profilePicture` (File): Profile picture file

**Example Request:**
```bash
curl -X POST http://localhost:8080/admins/clients \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "gymId=1" \
  -F "firstName=John" \
  -F "lastName=Doe" \
  -F "email=john.doe@example.com" \
  -F "phoneNumber=+1234567890" \
  -F "bio=New gym member" \
  -F "profileImage=@profile.jpg"
```

### 2. Create Client with JSON
**POST** `/admins/clients`

**Content-Type:** `application/json`

**Request Body:**
```json
{
  "gymId": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phoneNumber": "+1234567890",
  "bio": "New gym member",
  "password": "optional_password"
}
```

## Automatic Membership Creation

When a client is created, the system automatically:

1. **Creates a new membership** with the following properties:
   - **Price**: Fixed at 100.0
   - **Start Date**: Today's date
   - **End Date**: Today's date + 1 month
   - **Type**: "monthly"

2. **Associates the membership** with the created client

3. **Validates the gym** exists before creating the client

## Response

**Success Response (201 Created):**
```json
{
  "id": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phoneNumber": "+1234567890",
  "bio": "New gym member",
  "profilePictureUrl": "/uploads/profile-pictures/filename.jpg",
  "remainingCheckIns": 3,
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

**Error Response (400 Bad Request):**
```json
{
  "error": "gymId is required"
}
```

## Notes

- The `gymId` parameter is **required** for both endpoints
- If no password is provided, a random 8-character password will be generated
- Profile pictures are stored in the `/uploads/profile-pictures/` directory
- The membership is automatically created and linked to the client
- Only users with ADMIN role can access these endpoints

