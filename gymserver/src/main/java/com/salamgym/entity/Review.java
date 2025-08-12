// Review.java
package com.salamgym.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private int rating;
    private String comment;
    private LocalDate date;

    @ManyToOne
    @JoinColumn(name = "reviewer_id")
    private Client reviewer;

    @ManyToOne
    @JoinColumn(name = "coach_id")
    private Coach coach;
}