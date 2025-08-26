package com.salamgym.service;

import com.salamgym.dto.BookingRequestDTO;
import com.salamgym.entity.Booking;
import com.salamgym.entity.Coach;
import com.salamgym.entity.Client;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class WebSocketService {

        private final SimpMessagingTemplate messagingTemplate;

        public WebSocketService(SimpMessagingTemplate messagingTemplate) {
                this.messagingTemplate = messagingTemplate;
        }

        public void sendBookingRequestNotification(Coach coach, Client client, BookingRequestDTO request) {
                Map<String, Object> notification = Map.of(
                                "type", "BOOKING_REQUEST",
                                "message",
                                "New booking request from " + client.getFirstName() + " " + client.getLastName(),
                                "clientId", client.getId(),
                                "clientName", client.getFirstName() + " " + client.getLastName(),
                                "requestedDateTime", request.getRequestedDateTime(),
                                "sessionType", request.getSessionType(),
                                "durationMinutes", request.getDurationMinutes(),
                                "notes", request.getNotes(),
                                "timestamp", System.currentTimeMillis());

                // Send to specific coach
                messagingTemplate.convertAndSendToUser(
                                coach.getEmail(),
                                "/queue/booking-requests",
                                notification);

                // Also send to general topic for admin dashboard
                messagingTemplate.convertAndSend(
                                "/topic/booking-requests",
                                notification);
        }

        public void sendBookingStatusUpdate(Client client, Booking booking) {
                Map<String, Object> notification = Map.of(
                                "type", "BOOKING_STATUS_UPDATE",
                                "bookingId", booking.getId(),
                                "status", booking.getStatus(),
                                "message", "Your booking request has been " + booking.getStatus().toLowerCase(),
                                "coachName", booking.getCoach().getFirstName() + " " + booking.getCoach().getLastName(),
                                "timestamp", System.currentTimeMillis());

                // Send to specific client
                messagingTemplate.convertAndSendToUser(
                                client.getEmail(),
                                "/queue/booking-updates",
                                notification);
        }

        public void sendBookingAcceptedNotification(Client client, Booking booking) {
                Map<String, Object> notification = Map.of(
                                "type", "BOOKING_ACCEPTED",
                                "bookingId", booking.getId(),
                                "message", "Your booking request has been accepted!",
                                "coachName", booking.getCoach().getFirstName() + " " + booking.getCoach().getLastName(),
                                "sessionDateTime", booking.getServiceDateTime(),
                                "sessionType", booking.getSessionType(),
                                "coachNotes", booking.getCoachNotes() != null ? booking.getCoachNotes() : "",
                                "timestamp", System.currentTimeMillis());

                messagingTemplate.convertAndSendToUser(
                                client.getEmail(),
                                "/queue/notifications",
                                notification);
        }

        public void sendBookingRejectedNotification(Client client, Booking booking) {
                Map<String, Object> notification = Map.of(
                                "type", "BOOKING_REJECTED",
                                "bookingId", booking.getId(),
                                "message", "Your booking request has been rejected.",
                                "coachName", booking.getCoach().getFirstName() + " " + booking.getCoach().getLastName(),
                                "rejectionReason",
                                booking.getRejectionReason() != null ? booking.getRejectionReason() : "",
                                "timestamp", System.currentTimeMillis());

                messagingTemplate.convertAndSendToUser(
                                client.getEmail(),
                                "/queue/notifications",
                                notification);
        }

        // Client notification methods
        public void sendMembershipExpirationNotification(Client client, int daysUntilExpiration) {
                Map<String, Object> notification = Map.of(
                                "type", "MEMBERSHIP_EXPIRATION",
                                "message",
                                "Your membership will expire in " + daysUntilExpiration
                                                + " days. Renew now to continue enjoying all benefits!",
                                "daysUntilExpiration", daysUntilExpiration,
                                "clientName", client.getFirstName() + " " + client.getLastName(),
                                "timestamp", System.currentTimeMillis());

                messagingTemplate.convertAndSendToUser(
                                client.getEmail(),
                                "/queue/notifications",
                                notification);
        }

        public void sendMembershipRenewedNotification(Client client, String membershipType, int durationMonths) {
                Map<String, Object> notification = Map.of(
                                "type", "MEMBERSHIP_RENEWED",
                                "message",
                                "Your " + membershipType + " membership has been successfully renewed for "
                                                + durationMonths + " months!",
                                "membershipType", membershipType,
                                "durationMonths", durationMonths,
                                "clientName", client.getFirstName() + " " + client.getLastName(),
                                "timestamp", System.currentTimeMillis());

                messagingTemplate.convertAndSendToUser(
                                client.getEmail(),
                                "/queue/notifications",
                                notification);
        }

        public void sendGeneralNotification(Client client, String title, String message, String notificationType) {
                Map<String, Object> notification = Map.of(
                                "type", notificationType,
                                "title", title,
                                "message", message,
                                "clientName", client.getFirstName() + " " + client.getLastName(),
                                "timestamp", System.currentTimeMillis());

                messagingTemplate.convertAndSendToUser(
                                client.getEmail(),
                                "/queue/notifications",
                                notification);
        }
}
