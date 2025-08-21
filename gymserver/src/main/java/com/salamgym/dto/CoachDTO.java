package com.salamgym.dto;

import com.salamgym.entity.Coach;
import com.salamgym.entity.Gym;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

import java.util.List;
import java.util.stream.Collectors;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CoachDTO {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String bio;
    private String profilePictureUrl;
    private String specialties;
    private String certifications;
    private String services;
    private boolean acceptNewClients;
    private boolean active;
    private GymDTO gym;
    private Double averageRating;
    private Integer totalRatings;
    private LocalDateTime createdAt;
    private List<ReviewDTO> reviews;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GymDTO {
        private Long id;
        private String name;
    }

    public static CoachDTO fromCoach(Coach coach) {
        CoachDTO dto = new CoachDTO();
        dto.setId(coach.getId());
        dto.setFirstName(coach.getFirstName());
        dto.setLastName(coach.getLastName());
        dto.setEmail(coach.getEmail());
        dto.setPhoneNumber(coach.getPhoneNumber());
        dto.setBio(coach.getBio());
        dto.setProfilePictureUrl(coach.getProfilePictureUrl());
        dto.setSpecialties(coach.getSpecialties());
        dto.setCertifications(coach.getCertifications());
        dto.setServices(coach.getServices());
        dto.setAcceptNewClients(coach.isAcceptNewClients());
        dto.setActive(coach.isActive());
        dto.setAverageRating(coach.getAverageRating());
        dto.setTotalRatings(coach.getTotalRatings());
        dto.setCreatedAt(coach.getCreatedAt());

        // Set gym info
        if (coach.getGym() != null) {
            GymDTO gymDTO = new GymDTO();
            gymDTO.setId(coach.getGym().getId());
            gymDTO.setName(coach.getGym().getName());
            dto.setGym(gymDTO);
        }

        // Set reviews with reviewer info
        if (coach.getReviews() != null) {
            List<ReviewDTO> reviewDTOs = coach.getReviews().stream()
                    .map(ReviewDTO::fromReview)
                    .collect(Collectors.toList());
            dto.setReviews(reviewDTOs);
        }

        return dto;
    }
}
