// BookingRepository.java
package com.salamgym.repository;

import com.salamgym.entity.Booking;
import com.salamgym.entity.Client;
import com.salamgym.entity.Coach;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByClient(Client client);
    List<Booking> findByCoach(Coach coach);
    List<Booking> findByDate(LocalDate date);
    List<Booking> findByStatus(String status);
}