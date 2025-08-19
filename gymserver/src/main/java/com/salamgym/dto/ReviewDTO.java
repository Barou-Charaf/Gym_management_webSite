package com.salamgym.dto;

import com.salamgym.entity.Review;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReviewDTO {
    private Long id;
    private int rating;
    private String comment;
    private LocalDateTime createdAt;
    private ReviewerDTO reviewer;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReviewerDTO {
        private Long id;
        private String firstName;
        private String lastName;
        private String profilePictureUrl;
    }

    public static ReviewDTO fromReview(Review review) {
        ReviewDTO dto = new ReviewDTO();
        dto.setId(review.getId());
        dto.setRating(review.getRating());
        dto.setComment(review.getComment());
        dto.setCreatedAt(review.getCreatedAt());

        if (review.getReviewer() != null) {
            ReviewerDTO reviewerDTO = new ReviewerDTO();
            reviewerDTO.setId(review.getReviewer().getId());
            reviewerDTO.setFirstName(review.getReviewer().getFirstName());
            reviewerDTO.setLastName(review.getReviewer().getLastName());
            reviewerDTO.setProfilePictureUrl(review.getReviewer().getProfilePictureUrl());
            dto.setReviewer(reviewerDTO);
        }

        return dto;
    }
}
