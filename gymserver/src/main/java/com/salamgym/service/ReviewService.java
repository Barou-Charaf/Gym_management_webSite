package com.salamgym.service;

import com.salamgym.entity.Review;
import com.salamgym.entity.Coach;
import com.salamgym.entity.Client;
import com.salamgym.repository.ReviewRepository;
import com.salamgym.repository.CoachRepository;
import com.salamgym.repository.ClientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final CoachRepository coachRepository;
    private final ClientRepository clientRepository;

    public ReviewService(ReviewRepository reviewRepository,
            CoachRepository coachRepository,
            ClientRepository clientRepository) {
        this.reviewRepository = reviewRepository;
        this.coachRepository = coachRepository;
        this.clientRepository = clientRepository;
    }

    @Transactional
    public Review createReview(Long coachId, Long clientId, int rating, String comment) {
        // Validate rating
        if (rating < 1 || rating > 5) {
            throw new RuntimeException("Rating must be between 1 and 5");
        }

        // Check if coach exists
        Coach coach = coachRepository.findById(coachId)
                .orElseThrow(() -> new RuntimeException("Coach not found"));

        // Check if client exists
        Client client = clientRepository.findById(clientId)
                .orElseThrow(() -> new RuntimeException("Client not found"));

        // Check if client already reviewed this coach
        Optional<Review> existingReview = reviewRepository.findByCoachIdAndReviewerId(coachId, clientId);
        if (existingReview.isPresent()) {
            throw new RuntimeException("You have already reviewed this coach");
        }

        // Create new review
        Review review = new Review();
        review.setCoach(coach);
        review.setReviewer(client);
        review.setRating(rating);
        review.setComment(comment);

        Review savedReview = reviewRepository.save(review);

        // Update coach's average rating
        updateCoachRating(coach);

        return savedReview;
    }

    @Transactional
    public Review updateReview(Long reviewId, Long clientId, int rating, String comment) {
        // Validate rating
        if (rating < 1 || rating > 5) {
            throw new RuntimeException("Rating must be between 1 and 5");
        }

        // Find review
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        // Check if client owns this review
        if (!review.getReviewer().getId().equals(clientId)) {
            throw new RuntimeException("You can only update your own reviews");
        }

        // Update review
        review.setRating(rating);
        review.setComment(comment);

        Review savedReview = reviewRepository.save(review);

        // Update coach's average rating
        updateCoachRating(review.getCoach());

        return savedReview;
    }

    @Transactional
    public void deleteReview(Long reviewId, Long clientId) {
        // Find review
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        // Check if client owns this review
        if (!review.getReviewer().getId().equals(clientId)) {
            throw new RuntimeException("You can only delete your own reviews");
        }

        Coach coach = review.getCoach();
        reviewRepository.delete(review);

        // Update coach's average rating
        updateCoachRating(coach);
    }

    public List<Review> getReviewsByCoach(Long coachId) {
        return reviewRepository.findByCoachId(coachId);
    }

    public List<Review> getReviewsByCoachOrdered(Long coachId) {
        Coach coach = coachRepository.findById(coachId)
                .orElseThrow(() -> new RuntimeException("Coach not found"));
        return reviewRepository.findByCoachOrderByCreatedAtDesc(coach);
    }

    public Optional<Review> getReviewByCoachAndClient(Long coachId, Long clientId) {
        return reviewRepository.findByCoachIdAndReviewerId(coachId, clientId);
    }

    @Transactional
    public void updateCoachRating(Coach coach) {
        Double averageRating = reviewRepository.getAverageRatingByCoach(coach);
        long totalRatings = reviewRepository.countByCoach(coach);

        coach.setAverageRating(averageRating != null ? averageRating : 0.0);
        coach.setTotalRatings((int) totalRatings);
        coachRepository.save(coach);
    }

    public Double getAverageRatingByCoach(Long coachId) {
        Coach coach = coachRepository.findById(coachId)
                .orElseThrow(() -> new RuntimeException("Coach not found"));
        return reviewRepository.getAverageRatingByCoach(coach);
    }

    public long getTotalRatingsByCoach(Long coachId) {
        Coach coach = coachRepository.findById(coachId)
                .orElseThrow(() -> new RuntimeException("Coach not found"));
        return reviewRepository.countByCoach(coach);
    }
}


