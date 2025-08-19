package com.salamgym.controller;

import com.salamgym.entity.Review;
import com.salamgym.service.ReviewService;
import com.salamgym.service.ClientService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import com.salamgym.dto.ReviewDTO;

@RestController
@RequestMapping("/reviews")
public class ReviewController {

    private final ReviewService reviewService;
    private final ClientService clientService;

    public ReviewController(ReviewService reviewService, ClientService clientService) {
        this.reviewService = reviewService;
        this.clientService = clientService;
    }

    // Public endpoint - Get all reviews for a coach
    @GetMapping("/coach/{coachId}")
    public ResponseEntity<List<ReviewDTO>> getReviewsByCoach(@PathVariable Long coachId) {
        try {
            List<Review> reviews = reviewService.getReviewsByCoachOrdered(coachId);
            List<ReviewDTO> reviewDTOs = reviews.stream()
                    .map(ReviewDTO::fromReview)
                    .collect(java.util.stream.Collectors.toList());
            return ResponseEntity.ok(reviewDTOs);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    // Client endpoint - Create a review
    @PostMapping
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<?> createReview(@RequestBody Map<String, Object> request) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String clientEmail = auth.getName();

            // Get client ID from email
            Long clientId = clientService.findByEmail(clientEmail)
                    .orElseThrow(() -> new RuntimeException("Client not found"))
                    .getId();

            Long coachId = Long.valueOf(request.get("coachId").toString());
            Integer rating = Integer.valueOf(request.get("rating").toString());
            String comment = (String) request.get("comment");

            Review review = reviewService.createReview(coachId, clientId, rating, comment);
            return ResponseEntity.status(HttpStatus.CREATED).body(review);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Client endpoint - Update a review
    @PutMapping("/{reviewId}")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<?> updateReview(@PathVariable Long reviewId,
            @RequestBody Map<String, Object> request) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String clientEmail = auth.getName();

            // Get client ID from email
            Long clientId = clientService.findByEmail(clientEmail)
                    .orElseThrow(() -> new RuntimeException("Client not found"))
                    .getId();

            Integer rating = Integer.valueOf(request.get("rating").toString());
            String comment = (String) request.get("comment");

            Review review = reviewService.updateReview(reviewId, clientId, rating, comment);
            return ResponseEntity.ok(review);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Client endpoint - Delete a review
    @DeleteMapping("/{reviewId}")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<?> deleteReview(@PathVariable Long reviewId) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String clientEmail = auth.getName();

            // Get client ID from email
            Long clientId = clientService.findByEmail(clientEmail)
                    .orElseThrow(() -> new RuntimeException("Client not found"))
                    .getId();

            reviewService.deleteReview(reviewId, clientId);
            return ResponseEntity.ok(Map.of("message", "Review deleted successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Client endpoint - Get client's review for a specific coach
    @GetMapping("/coach/{coachId}/my-review")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<?> getMyReviewForCoach(@PathVariable Long coachId) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String clientEmail = auth.getName();

            // Get client ID from email
            Long clientId = clientService.findByEmail(clientEmail)
                    .orElseThrow(() -> new RuntimeException("Client not found"))
                    .getId();

            Optional<Review> review = reviewService.getReviewByCoachAndClient(coachId, clientId);
            if (review.isPresent()) {
                return ResponseEntity.ok(review.get());
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "No review found for this coach"));
            }
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }
}
