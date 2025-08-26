package com.salamgym.service;

import com.salamgym.entity.Notification;
import com.salamgym.entity.Client;
import com.salamgym.entity.Booking;
import com.salamgym.repository.NotificationRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import com.salamgym.entity.Coach;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final EmailService emailService; // optional: your project already has this
    private final WebSocketService webSocketService;

    public NotificationService(NotificationRepository notificationRepository, EmailService emailService,
            WebSocketService webSocketService) {
        this.notificationRepository = notificationRepository;
        this.emailService = emailService;
        this.webSocketService = webSocketService;
    }

    /**
     * Create and send a notification.
     * If recipient is "ADMIN" this targets all admins (stored as recipient "ADMIN"
     * so admin users will see it).
     * If emailAlso==true and recipient is a user email, an email will be sent via
     * EmailService (if available).
     */
    public Notification createAndSend(String recipient, String title, String body, boolean emailAlso) {
        Notification n = new Notification();
        n.setRecipient(recipient);
        n.setTitle(title);
        n.setBody(body);
        n.setCreatedAt(LocalDateTime.now());
        n.setReadFlag(false);
        Notification saved = notificationRepository.save(n);

        if (emailAlso && recipient != null && !recipient.equalsIgnoreCase("ADMIN")) {
            try {
                if (emailService != null) {
                    // emailService should handle html/plain, provide simple wrapper
                    emailService.sendEmail(recipient, title, body);
                }
            } catch (Exception ex) {
                // don't fail saving the notification if email fails
                ex.printStackTrace();
            }
        }

        return saved;
    }

    // convenience aliases (some older code called these)
    public Notification createAndSendToUser(String userEmail, String title, String body, boolean emailAlso) {
        return createAndSend(userEmail, title, body, emailAlso);
    }

    public Notification createAndSendToAdmins(String title, String body) {
        return createAndSend("ADMIN", title, body, false);
    }

    /**
     * Return notifications for username.
     * - Everyone gets notifications where recipient == username.
     * - Admin users additionally get notifications where recipient == "ADMIN".
     */
    public List<Notification> getNotificationsFor(String username) {
        // build recipients list
        boolean isAdmin = currentUserIsAdmin();
        if (isAdmin) {
            return notificationRepository.findByRecipientIn(List.of(username, "ADMIN"));
        } else {
            return notificationRepository.findByRecipient(username);
        }
    }

    /**
     * Mark a notification as read (only allowed if it's for this user or ADMIN and
     * user is admin).
     */
    public Notification markAsRead(Long id, String username) {
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        boolean isAdmin = currentUserIsAdmin();
        if (n.getRecipient().equals(username) || (n.getRecipient().equals("ADMIN") && isAdmin)) {
            n.setReadFlag(true);
            return notificationRepository.save(n);
        } else {
            throw new SecurityException("Not allowed to mark this notification");
        }
    }

    private boolean currentUserIsAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null)
            return false;
        for (GrantedAuthority ga : auth.getAuthorities()) {
            if ("ROLE_ADMIN".equals(ga.getAuthority()))
                return true;
        }
        return false;
    }

    // Specific notification methods for client events
    public Notification createMembershipExpirationNotification(Client client, int daysUntilExpiration) {
        String title = "Membership Expiration Reminder";
        String body = "Your membership will expire in " + daysUntilExpiration
                + " days. Renew now to continue enjoying all benefits!";

        Notification notification = createAndSend(client.getEmail(), title, body, true);

        // Send real-time notification via WebSocket
        try {
            webSocketService.sendMembershipExpirationNotification(client, daysUntilExpiration);
        } catch (Exception ex) {
            // Don't fail if WebSocket fails
            ex.printStackTrace();
        }

        return notification;
    }

    public Notification createMembershipRenewedNotification(Client client, String membershipType, int durationMonths) {
        String title = "Membership Renewed Successfully";
        String body = "Your " + membershipType + " membership has been successfully renewed for " + durationMonths
                + " months!";

        Notification notification = createAndSend(client.getEmail(), title, body, false);

        // Send real-time notification via WebSocket
        try {
            webSocketService.sendMembershipRenewedNotification(client, membershipType, durationMonths);
        } catch (Exception ex) {
            // Don't fail if WebSocket fails
            ex.printStackTrace();
        }

        return notification;
    }

    public Notification createBookingAcceptedNotification(Client client, Booking booking) {
        String title = "Booking Request Accepted";
        String body = "Your booking request with " + booking.getCoach().getFirstName() + " " +
                booking.getCoach().getLastName() + " has been accepted! Session scheduled for " +
                booking.getServiceDateTime().toString();

        // Add coach notes if available
        if (booking.getCoachNotes() != null && !booking.getCoachNotes().trim().isEmpty()) {
            body += "\n\nCoach's message: " + booking.getCoachNotes();
        }

        Notification notification = createAndSend(client.getEmail(), title, body, false);

        // Send real-time notification via WebSocket
        try {
            webSocketService.sendBookingAcceptedNotification(client, booking);
        } catch (Exception ex) {
            // Don't fail if WebSocket fails
            ex.printStackTrace();
        }

        return notification;
    }

    public Notification createBookingRejectedNotification(Client client, Booking booking) {
        String title = "Booking Request Rejected";
        String body = "Your booking request with " + booking.getCoach().getFirstName() + " " +
                booking.getCoach().getLastName() + " has been rejected.";

        // Add rejection reason if available
        if (booking.getRejectionReason() != null && !booking.getRejectionReason().trim().isEmpty()) {
            body += "\n\nReason: " + booking.getRejectionReason();
        }

        Notification notification = createAndSend(client.getEmail(), title, body, false);

        // Send real-time notification via WebSocket
        try {
            webSocketService.sendBookingRejectedNotification(client, booking);
        } catch (Exception ex) {
            // Don't fail if WebSocket fails
            ex.printStackTrace();
        }

        return notification;
    }

    public Notification createGeneralNotification(Client client, String title, String message,
            String notificationType) {
        Notification notification = createAndSend(client.getEmail(), title, message, false);

        // Send real-time notification via WebSocket
        try {
            webSocketService.sendGeneralNotification(client, title, message, notificationType);
        } catch (Exception ex) {
            // Don't fail if WebSocket fails
            ex.printStackTrace();
        }

        return notification;
    }

    /**
     * Mark all notifications as read for a user
     */
    public void markAllAsRead(String username) {
        List<Notification> unreadNotifications = notificationRepository.findByRecipientAndReadFlagFalse(username);
        for (Notification notification : unreadNotifications) {
            notification.setReadFlag(true);
            notificationRepository.save(notification);
        }
    }

    /**
     * Get unread count for a user
     */
    public int getUnreadCount(String username) {
        boolean isAdmin = currentUserIsAdmin();
        if (isAdmin) {
            return notificationRepository.countByRecipientInAndReadFlagFalse(List.of(username, "ADMIN"));
        } else {
            return notificationRepository.countByRecipientAndReadFlagFalse(username);
        }
    }

    /**
     * Check for membership expiration and send notifications
     * This method should be called by a scheduled task
     */
    public void checkMembershipExpiration() {
        // This would typically query clients whose membership expires soon
        // For now, we'll create a placeholder method
        // In a real implementation, you would:
        // 1. Query clients whose membership expires in the next 7, 3, and 1 days
        // 2. Send appropriate notifications
        // 3. Use the ClientService to get client data

        System.out.println("Checking for membership expiration...");
        // TODO: Implement actual membership expiration check
        // This would involve:
        // - Querying the client/membership table
        // - Finding clients with expiring memberships
        // - Calling createMembershipExpirationNotification for each
    }
}
