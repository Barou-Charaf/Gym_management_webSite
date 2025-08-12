// Client.java - FIXED: Removed duplicate phoneNumber field
package com.salamgym.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Client extends User {

    private String bio;
    private String profilePictureUrl;
    private int remainingCheckIns = 3;

    @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "membership_id")
    private Membership membership;

    @ManyToOne
    @JoinColumn(name = "gym_id")
    private Gym gym;

    @Override
    public String getRole() {
        return "CLIENT";
    }
}