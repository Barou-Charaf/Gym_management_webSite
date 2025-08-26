package com.salamgym.controller;

import com.salamgym.entity.Notification;
import com.salamgym.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    // Get all notifications for current user (also admin sees ADMIN-targeted ones)
    @GetMapping("/me")
    public ResponseEntity<List<Notification>> getMyNotifications(Authentication authentication) {
        String username = authentication.getName();
        List<Notification> list = notificationService.getNotificationsFor(username);
        return ResponseEntity.ok(list);
    }

    // Mark a notification as read (owner or admin can mark)
    @PutMapping("/{id}/read")
    public ResponseEntity<Notification> markRead(@PathVariable Long id, Authentication authentication) {
        String username = authentication.getName();
        Notification n = notificationService.markAsRead(id, username);
        return ResponseEntity.ok(n);
    }

    // Mark all notifications as read for current user
    @PutMapping("/mark-all-read")
    public ResponseEntity<?> markAllAsRead(Authentication authentication) {
        String username = authentication.getName();
        notificationService.markAllAsRead(username);
        return ResponseEntity.ok(Map.of("message", "All notifications marked as read"));
    }

    // Get unread count for current user
    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Object>> getUnreadCount(Authentication authentication) {
        String username = authentication.getName();
        int count = notificationService.getUnreadCount(username);
        return ResponseEntity.ok(Map.of("unreadCount", count));
    }
}
