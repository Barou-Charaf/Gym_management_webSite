package com.salamgym.controller;

import com.salamgym.entity.Booking;
import com.salamgym.entity.Client;
import com.salamgym.entity.Coach;
import com.salamgym.service.BookingService;
import com.salamgym.service.ClientService;
import com.salamgym.service.CoachService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/bookings")
public class BookingController {

    private final BookingService bookingService;
    private final ClientService clientService;
    private final CoachService coachService;

    public BookingController(BookingService bookingService,
            ClientService clientService,
            CoachService coachService) {
        this.bookingService = bookingService;
        this.clientService = clientService;
        this.coachService = coachService;
    }

    // Admin can get all bookings and filter/search
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Booking>> listAll(@RequestParam(required = false) String status,
            @RequestParam(required = false) String clientName,
            @RequestParam(required = false) String coachName,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to) {
        if (status != null)
            return ResponseEntity.ok(bookingService.filterByStatus(status));
        if (clientName != null)
            return ResponseEntity.ok(bookingService.searchByClientName(clientName));
        if (coachName != null)
            return ResponseEntity.ok(bookingService.searchByCoachName(coachName));
        if (from != null && to != null)
            return ResponseEntity.ok(bookingService.filterByDateRange(from, to));
        return ResponseEntity.ok(bookingService.all());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Booking> getOne(@PathVariable Long id) {
        Booking b = bookingService.get(id);
        return b == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(b);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Booking> create(@RequestBody Booking booking) {
        Booking saved = bookingService.create(booking);
        return ResponseEntity.status(201).body(saved);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        bookingService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // New endpoints for booking workflow

    // Client requests a booking with a coach
    @PostMapping("/request")
    public ResponseEntity<?> requestBooking(@RequestBody Map<String, Object> request, Authentication authentication) {
        try {
            Long coachId = Long.valueOf(request.get("coachId").toString());
            LocalDateTime serviceDateTime = LocalDateTime.parse(request.get("serviceDateTime").toString());

            // Get current user (client)
            String clientEmail = authentication.getName();
            Client client = clientService.findByEmail(clientEmail)
                    .orElseThrow(() -> new RuntimeException("Client not found"));

            // Get coach
            Coach coach = coachService.getCoachById(coachId)
                    .orElseThrow(() -> new RuntimeException("Coach not found"));

            // Check if coach accepts new clients
            if (!coach.isAcceptNewClients()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Coach is not accepting new clients"));
            }

            // Create booking
            Booking booking = new Booking();
            booking.setClient(client);
            booking.setCoach(coach);
            booking.setServiceDateTime(serviceDateTime);
            booking.setStatus(Booking.STATUS_PENDING);

            Booking saved = bookingService.create(booking);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Coach gets their pending bookings
    @GetMapping("/coach/pending")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<List<Booking>> getPendingBookings(Authentication authentication) {
        try {
            String coachEmail = authentication.getName();
            Coach coach = coachService.findByEmail(coachEmail)
                    .orElseThrow(() -> new RuntimeException("Coach not found"));

            List<Booking> pendingBookings = bookingService.getPendingBookingsForCoach(coach.getId());
            return ResponseEntity.ok(pendingBookings);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    // Coach gets all their bookings
    @GetMapping("/coach/all")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<List<Booking>> getCoachBookings(Authentication authentication) {
        try {
            String coachEmail = authentication.getName();
            Coach coach = coachService.findByEmail(coachEmail)
                    .orElseThrow(() -> new RuntimeException("Coach not found"));

            List<Booking> bookings = bookingService.getBookingsForCoach(coach.getId());
            return ResponseEntity.ok(bookings);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    // Coach accepts a booking
    @PutMapping("/{id}/accept")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<?> acceptBooking(@PathVariable Long id,
            @RequestBody(required = false) Map<String, String> request,
            Authentication authentication) {
        try {
            String coachEmail = authentication.getName();
            Coach coach = coachService.findByEmail(coachEmail)
                    .orElseThrow(() -> new RuntimeException("Coach not found"));

            String notes = request != null ? request.get("notes") : null;
            Booking updated = bookingService.acceptBooking(id, coach.getId(), notes);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Coach rejects a booking
    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<?> rejectBooking(@PathVariable Long id,
            @RequestBody(required = false) Map<String, String> request,
            Authentication authentication) {
        try {
            String coachEmail = authentication.getName();
            Coach coach = coachService.findByEmail(coachEmail)
                    .orElseThrow(() -> new RuntimeException("Coach not found"));

            String notes = request != null ? request.get("notes") : null;
            Booking updated = bookingService.rejectBooking(id, coach.getId(), notes);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Coach completes a booking
    @PutMapping("/{id}/complete")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<?> completeBooking(@PathVariable Long id, Authentication authentication) {
        try {
            String coachEmail = authentication.getName();
            Coach coach = coachService.findByEmail(coachEmail)
                    .orElseThrow(() -> new RuntimeException("Coach not found"));

            Booking updated = bookingService.completeBooking(id, coach.getId());
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Client gets their bookings
    @GetMapping("/client/all")
    public ResponseEntity<List<Booking>> getClientBookings(Authentication authentication) {
        try {
            String clientEmail = authentication.getName();
            Client client = clientService.findByEmail(clientEmail)
                    .orElseThrow(() -> new RuntimeException("Client not found"));

            List<Booking> bookings = bookingService.getBookingsForClient(client.getId());
            return ResponseEntity.ok(bookings);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    // Client cancels a booking
    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelBooking(@PathVariable Long id, Authentication authentication) {
        try {
            String clientEmail = authentication.getName();
            Client client = clientService.findByEmail(clientEmail)
                    .orElseThrow(() -> new RuntimeException("Client not found"));

            Booking updated = bookingService.cancelBooking(id, client.getId());
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }
}
