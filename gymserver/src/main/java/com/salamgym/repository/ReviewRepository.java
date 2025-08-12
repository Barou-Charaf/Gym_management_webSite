// ReviewRepository.java
package com.salamgym.repository;

import com.salamgym.entity.Review;
import com.salamgym.entity.Client;
import com.salamgym.entity.Coach;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByCoach(Coach coach);
    List<Review> findByReviewer(Client client);
}