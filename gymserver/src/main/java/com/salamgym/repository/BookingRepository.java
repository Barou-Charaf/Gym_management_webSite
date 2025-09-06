package com.salamgym.repository;

import com.salamgym.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByStatus(String status);

    List<Booking> findByServiceDateTimeBetween(LocalDateTime start, LocalDateTime end);

    // Updated methods to use the new entity structure with relationships
    List<Booking> findByClient_FirstNameContainingIgnoreCaseOrClient_LastNameContainingIgnoreCase(String firstName,
            String lastName);

    List<Booking> findByCoach_FirstNameContainingIgnoreCaseOrCoach_LastNameContainingIgnoreCase(String firstName,
            String lastName);

    // New methods for the booking workflow
    List<Booking> findByCoach_IdAndStatus(Long coachId, String status);

    List<Booking> findByClient_Id(Long clientId);

    List<Booking> findByCoach_Id(Long coachId);

    // Duplicate prevention and sorting
    boolean existsByClient_IdAndRequestedDateTime(Long clientId, LocalDateTime requestedDateTime);

    boolean existsByClient_IdAndRequestedDateTimeAndIdNot(Long clientId, LocalDateTime requestedDateTime, Long id);

    List<Booking> findByClient_IdOrderByServiceDateTimeDesc(Long clientId);

    // Coach-centric queries for accepted, future sessions and ranges
    List<Booking> findByCoach_IdAndStatusAndServiceDateTimeAfter(Long coachId, String status, LocalDateTime after);

    List<Booking> findByCoach_IdAndClient_IdAndStatusAndServiceDateTimeAfter(Long coachId, Long clientId, String status,
            LocalDateTime after);

    List<Booking> findByCoach_IdAndStatusAndServiceDateTimeBetween(Long coachId, String status, LocalDateTime from,
            LocalDateTime to);

    // Delete methods for cascade deletion
    void deleteByCoach_Id(Long coachId);
}
