package com.salamgym.repository;

import com.salamgym.entity.SignupRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SignupRequestRepository extends JpaRepository<SignupRequest, Long> {

    // Find by email
    Optional<SignupRequest> findByEmail(String email);

    // Find by status
    List<SignupRequest> findByStatus(SignupRequest.SignupStatus status);

    // Find pending requests ordered by creation date
    @Query("SELECT sr FROM SignupRequest sr WHERE sr.status = 'PENDING' ORDER BY sr.createdAt ASC")
    List<SignupRequest> findPendingRequestsOrderedByDate();

    // Check if email already exists in pending or approved requests
    @Query("SELECT COUNT(sr) > 0 FROM SignupRequest sr WHERE sr.email = ?1 AND sr.status IN ('PENDING', 'APPROVED')")
    boolean existsByEmailAndStatusPendingOrApproved(String email);

    // Get count of pending requests
    @Query("SELECT COUNT(sr) FROM SignupRequest sr WHERE sr.status = 'PENDING'")
    long countPendingRequests();
}
