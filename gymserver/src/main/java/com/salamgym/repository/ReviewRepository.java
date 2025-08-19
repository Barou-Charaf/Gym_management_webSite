// ReviewRepository.java
package com.salamgym.repository;

import com.salamgym.entity.Review;
import com.salamgym.entity.Client;
import com.salamgym.entity.Coach;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByCoach(Coach coach);

    List<Review> findByReviewer(Client client);

    List<Review> findByCoachOrderByCreatedAtDesc(Coach coach);

    @Query("SELECT r FROM Review r WHERE r.coach.id = :coachId")
    List<Review> findByCoachId(@Param("coachId") Long coachId);

    @Query("SELECT r FROM Review r WHERE r.coach.id = :coachId AND r.reviewer.id = :reviewerId")
    Optional<Review> findByCoachIdAndReviewerId(@Param("coachId") Long coachId, @Param("reviewerId") Long reviewerId);

    @Query("SELECT COUNT(r) FROM Review r WHERE r.coach = :coach")
    long countByCoach(@Param("coach") Coach coach);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.coach = :coach")
    Double getAverageRatingByCoach(@Param("coach") Coach coach);
}