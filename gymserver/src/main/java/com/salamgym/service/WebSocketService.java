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
                "message", "New booking request from " + client.getFirstName() + " " + client.getLastName(),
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
                "timestamp", System.currentTimeMillis());

        messagingTemplate.convertAndSendToUser(
                client.getEmail(),
                "/queue/booking-updates",
                notification);
    }

    public void sendBookingRejectedNotification(Client client, Booking booking, String reason) {
        Map<String, Object> notification = Map.of(
                "type", "BOOKING_REJECTED",
                "bookingId", booking.getId(),
                "message", "Your booking request has been rejected",
                "reason", reason,
                "coachName", booking.getCoach().getFirstName() + " " + booking.getCoach().getLastName(),
                "timestamp", System.currentTimeMillis());

        messagingTemplate.convertAndSendToUser(
                client.getEmail(),
                "/queue/booking-updates",
                notification);
    }
}
