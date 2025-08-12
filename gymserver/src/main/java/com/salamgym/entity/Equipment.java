// Equipment.java - FIXED: Added gym relationship
package com.salamgym.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Equipment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    
    @Column(name = "`condition`")
    private String condition; // new / reusable
    
    private String status;    // available / inUse
    private String category;  // cardio / strength / functional / accessories
    private String imageUrl;
    
    @ManyToOne
    @JoinColumn(name = "gym_id")
    private Gym gym;
}