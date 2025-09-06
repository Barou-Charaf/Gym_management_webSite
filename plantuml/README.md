# PlantUML Use Case Diagrams - Gym Management System

This directory contains PlantUML code for all use case diagrams of the Gym Management System.

## 📁 Files Overview

### 1. **guest_use_cases.puml**
- **Actor:** Guest (unauthenticated user)
- **Use Cases:** 20 use cases
- **Key Features:**
  - Public browsing (home, equipment, trainers, shop)
  - E-commerce functionality (cart, checkout, orders)
  - Authentication (login, password reset, signup)
- **Special Notes:** Guest can become a Buyer for e-commerce or submit signup request to become Client

### 2. **client_use_cases.puml**
- **Actor:** Client (authenticated gym member)
- **Use Cases:** 32 use cases
- **Key Features:**
  - Profile management
  - Membership management
  - Booking training sessions
  - Real-time chat with coaches
  - Reviews and ratings
  - Gym services (check-in, attendance)
  - E-commerce (as buyer)
- **Special Notes:** Client can book sessions, chat with coaches, and rate their experience

### 3. **coach_use_cases.puml**
- **Actor:** Coach (authenticated trainer)
- **Use Cases:** 37 use cases
- **Key Features:**
  - Profile management (bio, specialties, certifications)
  - Booking management (accept/reject requests)
  - Real-time chat with clients
  - Review management
  - Client management
  - Analytics and reports
- **Special Notes:** Coach manages their bookings, communicates with clients, and tracks performance

### 4. **admin_use_cases.puml**
- **Actor:** Admin (system administrator)
- **Use Cases:** 71 use cases
- **Key Features:**
  - Complete user management (clients, coaches)
  - Signup request approval/rejection
  - Gym and membership management
  - Product and order management
  - Equipment and announcement management
  - System administration and analytics
- **Special Notes:** Admin has full system access and management capabilities

### 5. **master_use_cases.puml**
- **Actors:** All users (Guest, Client, Coach, Admin)
- **Use Cases:** 25 core system use cases
- **Key Features:**
  - High-level system overview
  - User relationships and interactions
  - System boundaries and modules
  - Actor inheritance and relationships
- **Special Notes:** Master diagram showing how all users interact with the system

## 🎨 Design Features

### **Visual Design:**
- **Clean Layout:** Taller than width for better readability
- **Color Coding:** Each actor has distinct colors
- **Clear Spacing:** No overlapping arrows or use cases
- **Professional Styling:** Consistent fonts and borders

### **Technical Features:**
- **Include Relationships:** Shows dependencies between use cases
- **Extend Relationships:** Shows optional extensions
- **Notes:** Detailed explanations for complex use cases
- **System Boundaries:** Clear separation of functionality
- **Actor Relationships:** Shows how users interact with each other

## 🔧 How to Use

### **Generate Diagrams:**
1. Use PlantUML online editor: http://www.plantuml.com/plantuml/uml/
2. Copy and paste the `.puml` file content
3. Generate PNG, SVG, or PDF output

### **View in IDE:**
- **VS Code:** Install PlantUML extension
- **IntelliJ:** Install PlantUML plugin
- **Eclipse:** Install PlantUML plugin

### **Command Line:**
```bash
# Install PlantUML
npm install -g node-plantuml

# Generate PNG
puml generate guest_use_cases.puml

# Generate SVG
puml generate -tsvg guest_use_cases.puml
```

## 📊 Statistics

| Diagram | Actor | Use Cases | Key Features |
|---------|-------|-----------|--------------|
| Guest | Guest | 20 | Public access, E-commerce, Auth |
| Client | Client | 32 | Booking, Chat, Reviews, Gym services |
| Coach | Coach | 37 | Booking mgmt, Chat, Client mgmt, Analytics |
| Admin | Admin | 71 | Full system management |
| Master | All | 25 | System overview, Relationships |

## 🎯 Use Cases Summary

### **Total Use Cases:** 185 unique use cases across all diagrams
### **Core Systems:**
- **Authentication System:** Login, password reset, signup
- **User Management:** Profile, roles, permissions
- **Booking System:** Training sessions, scheduling
- **Communication System:** Real-time chat, messaging
- **E-commerce System:** Products, cart, orders
- **Review System:** Ratings, feedback
- **Administration System:** Management, analytics, reports

## 🔗 Relationships

### **User Flow:**
1. **Guest** → Browse publicly → Signup → **Client**
2. **Client** → Book training → **Coach**
3. **Coach** → Provide training → **Client**
4. **Admin** → Manage all users and system

### **System Integration:**
- All users share common systems (authentication, profile, dashboard)
- Each user type has specialized functionality
- Admin has access to all user capabilities plus management features

## 📝 Notes for Documentation

These diagrams are suitable for:
- **System Documentation**
- **Requirements Analysis**
- **User Manuals**
- **Training Materials**
- **Project Presentations**
- **Academic Reports (Rapport de Stage)**

The diagrams follow UML standards and provide comprehensive coverage of the Gym Management System functionality.
