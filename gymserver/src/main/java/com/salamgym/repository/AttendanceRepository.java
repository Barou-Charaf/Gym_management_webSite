// AttendanceRepository.java
package com.salamgym.repository;

import com.salamgym.entity.Attendance;
import com.salamgym.entity.Client;
import com.salamgym.entity.Gym;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    List<Attendance> findByClient(Client client);
    List<Attendance> findByGym(Gym gym);
    List<Attendance> findByDate(LocalDate date);
}