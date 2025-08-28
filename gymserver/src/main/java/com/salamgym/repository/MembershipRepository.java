package com.salamgym.repository;

import com.salamgym.entity.Membership;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface MembershipRepository extends JpaRepository<Membership, Long> {

    @Query("SELECT m FROM Membership m WHERE m.startDate >= :startDate AND m.startDate < :endDate")
    List<Membership> findByStartDateBetween(@Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT m FROM Membership m WHERE m.clientId = :clientId ORDER BY m.startDate DESC")
    List<Membership> findByClientIdOrderByStartDateDesc(@Param("clientId") Long clientId);

    @Query("SELECT m FROM Membership m WHERE m.clientId = :clientId ORDER BY m.startDate ASC")
    List<Membership> findByClientIdOrderByStartDateAsc(@Param("clientId") Long clientId);
}
