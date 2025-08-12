package com.salamgym.repository;

import com.salamgym.entity.Coach;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface CoachRepository extends JpaRepository<Coach, Long> {
    Optional<Coach> findByEmail(String email);

    @Query("SELECT c FROM Coach c WHERE LOWER(c.firstName) LIKE LOWER(CONCAT('%', :name, '%')) OR LOWER(c.lastName) LIKE LOWER(CONCAT('%', :name, '%'))")
    List<Coach> searchByName(String name);

    List<Coach> findBySpecialtiesContainingIgnoreCase(String specialty);
    List<Coach> findByCertificationsContainingIgnoreCase(String certification);
    List<Coach> findByServicesContainingIgnoreCase(String service);
    List<Coach> findByAcceptNewClients(boolean acceptNewClients);
    List<Coach> findByActive(boolean active);
}
