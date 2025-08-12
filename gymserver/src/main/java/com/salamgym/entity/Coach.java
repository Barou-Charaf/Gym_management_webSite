// Coach.java
package com.salamgym.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.*;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Coach extends User {

    private String profilePictureUrl;
    private String bio; // description about himself
    private String specialties; // stored as comma-separated text
    private String certifications; // also comma-separated
    private String services; // services offered, comma-separated
    private boolean acceptNewClients;
    private boolean active;
    
    @ManyToOne
    @JoinColumn(name = "gym_id")
    private Gym gym;

    @Override
    public String getRole() {
        return "COACH";
    }
}