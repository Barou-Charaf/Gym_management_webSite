package com.salamgym.service;

import com.salamgym.dto.BookingRequestDTO;
import com.salamgym.entity.Booking;
import com.salamgym.entity.Client;
import com.salamgym.entity.Coach;
import com.salamgym.repository.BookingRepository;
import com.salamgym.repository.ClientRepository;
import com.salamgym.repository.CoachRepository;
import com.salamgym.service.WebSocketService;
import com.salamgym.service.NotificationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final ClientRepository clientRepository;
    private final CoachRepository coachRepository;
    private final WebSocketService webSocketService;
    private final NotificationService notificationService;

    public BookingService(BookingRepository bookingRepository,
            ClientRepository clientRepository,
            CoachRepository coachRepository,
            WebSocketService webSocketService,
            NotificationService notificationService) {
        this.bookingRepository = bookingRepository;
        this.clientRepository = clientRepository;
        this.coachRepository = coachRepository;
        this.webSocketService = webSocketService;
        this.notificationService = notificationService;
    }

    public Booking create(Booking booking) {
        return bookingRepository.save(booking);
    }

    public List<Booking> all() {
        return bookingRepository.findAll();
    }

    public Booking get(Long id) {
        return bookingRepository.findById(id).orElse(null);
    }

    public void delete(Long id) {
        bookingRepository.deleteById(id);
    }

    public List<Booking> filterByStatus(String status) {
        return bookingRepository.findByStatus(status);
    }

    public List<Booking> filterByDateRange(LocalDateTime from, LocalDateTime to) {
        return bookingRepository.findByServiceDateTimeBetween(from, to);
    }

    public List<Booking> searchByClientName(String q) {
        return bookingRepository.findByClient_FirstNameContainingIgnoreCaseOrClient_LastNameContainingIgnoreCase(q, q);
    }

    public List<Booking> searchByCoachName(String q) {
        return bookingRepository.findByCoach_FirstNameContainingIgnoreCaseOrCoach_LastNameContainingIgnoreCase(q, q);
    }

    // New methods for booking workflow
    public List<Booking> getPendingBookingsForCoach(Long coachId) {
        return bookingRepository.findByCoach_IdAndStatus(coachId, Booking.STATUS_PENDING);
    }

    public List<Booking> getBookingsForClient(Long clientId) {
        return bookingRepository.findByClient_IdOrderByServiceDateTimeDesc(clientId);
    }

    public List<Booking> getBookingsForCoach(Long coachId) {
        return bookingRepository.findByCoach_Id(coachId);
    }

    // Coach: list of accepted future sessions (upcoming)
    public List<Booking> getUpcomingSessionsForCoach(Long coachId) {
        return bookingRepository.findByCoach_IdAndStatusAndServiceDateTimeAfter(
                coachId, Booking.STATUS_ACCEPTED, LocalDateTime.now());
    }

    // Coach: count of active clients (with any future accepted session)
    public long getActiveClientCount(Long coachId) {
        return bookingRepository.findByCoach_IdAndStatusAndServiceDateTimeAfter(
                coachId, Booking.STATUS_ACCEPTED, LocalDateTime.now())
                .stream()
                .map(b -> b.getClient().getId())
                .distinct()
                .count();
    }

    // Coach: remove client from coach list => cancel future accepted sessions with
    // that client
    @Transactional
    public int removeClientFromCoach(Long coachId, Long clientId) {
        List<Booking> futureAccepted = bookingRepository
                .findByCoach_IdAndClient_IdAndStatusAndServiceDateTimeAfter(coachId, clientId,
                        Booking.STATUS_ACCEPTED, LocalDateTime.now());
        futureAccepted.forEach(b -> b.setStatus(Booking.STATUS_CANCELLED));
        bookingRepository.saveAll(futureAccepted);
        return futureAccepted.size();
    }

    // Coach: engagement overview by last N months (count accepted per month)
    public List<int[]> engagementLastMonths(Long coachId, int months) {
        LocalDateTime now = LocalDateTime.now();
        List<int[]> result = new java.util.ArrayList<>();
        for (int i = months - 1; i >= 0; i--) {
            LocalDateTime start = now.minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0)
                    .withNano(0);
            LocalDateTime end = start.plusMonths(1);
            int count = bookingRepository
                    .findByCoach_IdAndStatusAndServiceDateTimeBetween(coachId, Booking.STATUS_ACCEPTED, start, end)
                    .size();
            int year = start.getYear();
            int month = start.getMonthValue();
            result.add(new int[] { year, month, count });
        }
        return result;
    }

    // Coach: completed sessions overview by last N months (count completed per
    // month)
    public List<int[]> completedSessionsLastMonths(Long coachId, int months) {
        LocalDateTime now = LocalDateTime.now();
        List<int[]> result = new java.util.ArrayList<>();
        for (int i = months - 1; i >= 0; i--) {
            LocalDateTime start = now.minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0)
                    .withNano(0);
            LocalDateTime end = start.plusMonths(1);
            int count = bookingRepository
                    .findByCoach_IdAndStatusAndServiceDateTimeBetween(coachId, Booking.STATUS_COMPLETED, start, end)
                    .size();
            int year = start.getYear();
            int month = start.getMonthValue();
            result.add(new int[] { year, month, count });
        }
        return result;
    }

    @Transactional
    public Booking createBookingRequest(Long clientId, BookingRequestDTO request) {
        // Validate coach exists and is available
        Coach coach = coachRepository.findById(request.getCoachId())
                .orElseThrow(() -> new RuntimeException("Coach not found"));

        if (!coach.isActive() || !coach.isAcceptNewClients()) {
            throw new RuntimeException("Coach is not available for new bookings");
        }

        // Validate client exists
        Client client = clientRepository.findById(clientId)
                .orElseThrow(() -> new RuntimeException("Client not found"));

        // Validate requested date is in the future
        if (request.getRequestedDateTime().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Requested date must be in the future");
        }

        // Prevent duplicate booking requests for same client and datetime
        boolean exists = bookingRepository.existsByClient_IdAndRequestedDateTime(clientId,
                request.getRequestedDateTime());
        if (exists) {
            throw new RuntimeException("You already have a booking request at this date and time");
        }

        // Create booking request
        Booking booking = new Booking();
        booking.setClient(client);
        booking.setCoach(coach);
        booking.setRequestedDateTime(request.getRequestedDateTime());
        booking.setServiceDateTime(request.getRequestedDateTime()); // Initially same as requested
        booking.setStatus(Booking.STATUS_PENDING);
        booking.setNotes(request.getNotes());
        booking.setSessionType(request.getSessionType());
        booking.setDurationMinutes(request.getDurationMinutes());

        Booking savedBooking = bookingRepository.save(booking);

        // Send WebSocket notification to coach
        webSocketService.sendBookingRequestNotification(coach, client, request);

        return savedBooking;
    }

    @Transactional
    public Booking acceptBooking(Long bookingId, Long coachId, String notes) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getCoach().getId().equals(coachId)) {
            throw new RuntimeException("Coach can only accept their own bookings");
        }

        if (!Booking.STATUS_PENDING.equals(booking.getStatus())) {
            throw new RuntimeException("Can only accept pending bookings");
        }

        booking.setStatus(Booking.STATUS_ACCEPTED);
        if (notes != null && !notes.trim().isEmpty()) {
            booking.setCoachNotes(notes); // Store coach's notes in coachNotes field
        }

        Booking savedBooking = bookingRepository.save(booking);

        // Send WebSocket notification to client (with error handling)
        try {
            if (booking.getClient() != null && booking.getClient().getEmail() != null) {
                webSocketService.sendBookingAcceptedNotification(booking.getClient(), savedBooking);
                // Create notification in database
                notificationService.createBookingAcceptedNotification(booking.getClient(), savedBooking);
            }
        } catch (Exception e) {
            // Log the error but don't fail the booking acceptance
            System.err.println("Failed to send WebSocket notification: " + e.getMessage());
        }

        return savedBooking;
    }

    @Transactional
    public Booking rejectBooking(Long bookingId, Long coachId, String reason) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getCoach().getId().equals(coachId)) {
            throw new RuntimeException("Coach can only reject their own bookings");
        }

        if (!Booking.STATUS_PENDING.equals(booking.getStatus())) {
            throw new RuntimeException("Can only reject pending bookings");
        }

        booking.setStatus(Booking.STATUS_REJECTED);
        booking.setRejectionReason(reason);

        Booking savedBooking = bookingRepository.save(booking);

        // Send WebSocket notification to client (with error handling)
        try {
            if (booking.getClient() != null && booking.getClient().getEmail() != null) {
                webSocketService.sendBookingRejectedNotification(booking.getClient(), savedBooking);
                // Create notification in database
                notificationService.createBookingRejectedNotification(booking.getClient(), savedBooking);
            }
        } catch (Exception e) {
            // Log the error but don't fail the booking rejection
            System.err.println("Failed to send WebSocket notification: " + e.getMessage());
        }

        return savedBooking;
    }

    @Transactional
    public Booking updateClientBooking(Long bookingId, Long clientId, BookingRequestDTO request) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        if (!booking.getClient().getId().equals(clientId)) {
            throw new RuntimeException("You can only update your own bookings");
        }
        if (!Booking.STATUS_PENDING.equals(booking.getStatus())) {
            throw new RuntimeException("Only pending bookings can be updated");
        }

        if (request.getRequestedDateTime() != null) {
            if (request.getRequestedDateTime().isBefore(LocalDateTime.now())) {
                throw new RuntimeException("Requested date must be in the future");
            }
            boolean exists = bookingRepository.existsByClient_IdAndRequestedDateTimeAndIdNot(clientId,
                    request.getRequestedDateTime(), bookingId);
            if (exists) {
                throw new RuntimeException("You already have a booking request at this date and time");
            }
            booking.setRequestedDateTime(request.getRequestedDateTime());
            booking.setServiceDateTime(request.getRequestedDateTime());
        }
        if (request.getSessionType() != null)
            booking.setSessionType(request.getSessionType());
        if (request.getDurationMinutes() != null)
            booking.setDurationMinutes(request.getDurationMinutes());
        if (request.getNotes() != null)
            booking.setNotes(request.getNotes());

        return bookingRepository.save(booking);
    }

    @Transactional
    public void deleteClientBooking(Long bookingId, Long clientId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        if (!booking.getClient().getId().equals(clientId)) {
            throw new RuntimeException("You can only delete your own bookings");
        }
        if (!Booking.STATUS_PENDING.equals(booking.getStatus())) {
            throw new RuntimeException("Only pending bookings can be deleted");
        }
        bookingRepository.delete(booking);
    }

    public Booking cancelBooking(Long bookingId, Long clientId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getClient().getId().equals(clientId)) {
            throw new RuntimeException("Client can only cancel their own bookings");
        }

        if (Booking.STATUS_COMPLETED.equals(booking.getStatus())) {
            throw new RuntimeException("Cannot cancel completed bookings");
        }

        booking.setStatus(Booking.STATUS_CANCELLED);
        return bookingRepository.save(booking);
    }

    public Booking completeBooking(Long bookingId, Long coachId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getCoach().getId().equals(coachId)) {
            throw new RuntimeException("Coach can only complete their own bookings");
        }

        if (!Booking.STATUS_ACCEPTED.equals(booking.getStatus())) {
            throw new RuntimeException("Can only complete accepted bookings");
        }

        booking.setStatus(Booking.STATUS_COMPLETED);
        return bookingRepository.save(booking);
    }
}
