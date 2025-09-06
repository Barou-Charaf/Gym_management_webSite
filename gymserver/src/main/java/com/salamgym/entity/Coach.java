// Coach.java
package com.salamgym.entity;

import jakarta.persistence.*;
import lombok.*;

import jakarta.persistence.DiscriminatorValue;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import java.util.List;
import java.time.LocalDateTime;

@Entity
@DiscriminatorValue("COACH")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@NamedEntityGraph(name = "Coach.withGym", attributeNodes = {
        @NamedAttributeNode("gym")
})
public class Coach extends User {

    private String profilePictureUrl;

    @Column(length = 1000)
    private String bio; // description about himself

    private String specialties; // stored as comma-separated text
    private String certifications; // also comma-separated
    private String services; // services offered, comma-separated
    private boolean acceptNewClients;
    private boolean active;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "gym_id")
    private Gym gym;

    // Rating fields
    @Column(columnDefinition = "DECIMAL(3,2) DEFAULT 0.0")
    private Double averageRating = 0.0;

    @Column(columnDefinition = "INTEGER DEFAULT 0")
    private Integer totalRatings = 0;

    @OneToMany(mappedBy = "coach", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonManagedReference
    private List<Review> reviews;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Override
    public String getRole() {
        return "COACH";
    }

    public void calculateAverageRating() {
        if (reviews != null && !reviews.isEmpty()) {
            double sum = reviews.stream().mapToInt(Review::getRating).sum();
            this.averageRating = sum / reviews.size();
            this.totalRatings = reviews.size();
        } else {
            this.averageRating = 0.0;
            this.totalRatings = 0;
        }
    }
}