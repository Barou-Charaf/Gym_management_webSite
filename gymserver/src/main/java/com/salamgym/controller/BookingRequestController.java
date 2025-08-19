package com.salamgym.controller;

import com.salamgym.dto.BookingRequestDTO;
import com.salamgym.entity.Booking;
import com.salamgym.service.BookingService;
import com.salamgym.service.ClientService;
import com.salamgym.service.CoachService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/booking-requests")
public class BookingRequestController {

    private final BookingService bookingService;
    private final ClientService clientService;
    private final CoachService coachService;

    public BookingRequestController(BookingService bookingService, ClientService clientService,
            CoachService coachService) {
        this.bookingService = bookingService;
        this.clientService = clientService;
        this.coachService = coachService;
    }

    // Client endpoint - Create a booking request
    @PostMapping
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<?> createBookingRequest(@RequestBody BookingRequestDTO request) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String clientEmail = auth.getName();

            // Get client ID from email
            Long clientId = clientService.findByEmail(clientEmail)
                    .orElseThrow(() -> new RuntimeException("Client not found"))
                    .getId();

            Booking booking = bookingService.createBookingRequest(clientId, request);
            return ResponseEntity.status(HttpStatus.CREATED).body(booking);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Client endpoint - Update my booking request time/details
    @PutMapping("/{bookingId}")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<?> updateMyBooking(@PathVariable Long bookingId, @RequestBody BookingRequestDTO request) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            Long clientId = clientService.findByEmail(auth.getName()).orElseThrow().getId();
            Booking updated = bookingService.updateClientBooking(bookingId, clientId, request);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    // Client endpoint - Delete my booking request
    @DeleteMapping("/{bookingId}")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<?> deleteMyBooking(@PathVariable Long bookingId) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            Long clientId = clientService.findByEmail(auth.getName()).orElseThrow().getId();
            bookingService.deleteClientBooking(bookingId, clientId);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    // Coach endpoint - Get pending booking requests
    @GetMapping("/coach/pending")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<List<Booking>> getPendingBookingsForCoach() {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String coachEmail = auth.getName();

            // Get coach ID from email
            Long coachId = coachService.getCoachIdByEmail(coachEmail);

            List<Booking> pendingBookings = bookingService.getPendingBookingsForCoach(coachId);
            return ResponseEntity.ok(pendingBookings);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(List.of());
        }
    }

    // Coach endpoint - Accept a booking request
    @PutMapping("/{bookingId}/accept")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<?> acceptBookingRequest(
            @PathVariable Long bookingId,
            @RequestBody(required = false) Map<String, String> request) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String coachEmail = auth.getName();

            // Get coach ID from email
            Long coachId = coachService.getCoachIdByEmail(coachEmail);

            String notes = request != null ? request.get("notes") : null;
            Booking booking = bookingService.acceptBooking(bookingId, coachId, notes);
            return ResponseEntity.ok(booking);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Coach endpoint - Reject a booking request
    @PutMapping("/{bookingId}/reject")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<?> rejectBookingRequest(
            @PathVariable Long bookingId,
            @RequestBody Map<String, String> request) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String coachEmail = auth.getName();

            // Get coach ID from email
            Long coachId = coachService.getCoachIdByEmail(coachEmail);

            String reason = request.get("reason");
            if (reason == null || reason.trim().isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Rejection reason is required"));
            }

            Booking booking = bookingService.rejectBooking(bookingId, coachId, reason);
            return ResponseEntity.ok(booking);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Client endpoint - Get my booking requests
    @GetMapping("/my-requests")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<List<Booking>> getMyBookingRequests() {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String clientEmail = auth.getName();

            // Get client ID from email
            Long clientId = clientService.findByEmail(clientEmail)
                    .orElseThrow(() -> new RuntimeException("Client not found"))
                    .getId();

            List<Booking> myBookings = bookingService.getBookingsForClient(clientId);
            return ResponseEntity.ok(myBookings);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(List.of());
        }
    }
}
