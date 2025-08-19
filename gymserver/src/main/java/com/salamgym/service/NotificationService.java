package com.salamgym.service;

import com.salamgym.entity.Notification;
import com.salamgym.repository.NotificationRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final EmailService emailService; // optional: your project already has this

    public NotificationService(NotificationRepository notificationRepository, EmailService emailService) {
        this.notificationRepository = notificationRepository;
        this.emailService = emailService;
    }

    /**
     * Create and send a notification.
     * If recipient is "ADMIN" this targets all admins (stored as recipient "ADMIN" so admin users will see it).
     * If emailAlso==true and recipient is a user email, an email will be sent via EmailService (if available).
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
     * Mark a notification as read (only allowed if it's for this user or ADMIN and user is admin).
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
        if (auth == null) return false;
        for (GrantedAuthority ga : auth.getAuthorities()) {
            if ("ROLE_ADMIN".equals(ga.getAuthority())) return true;
        }
        return false;
    }
}
