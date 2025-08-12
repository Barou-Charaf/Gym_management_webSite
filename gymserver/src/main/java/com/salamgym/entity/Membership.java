// Membership.java
package com.salamgym.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Membership {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate startDate;
    private LocalDate endDate;
    private String type;
    private double price;

    public boolean isExpired() {
        return LocalDate.now().isAfter(endDate);
    }

    public void renew(int durationInDays) {
        this.startDate = LocalDate.now();
        this.endDate = this.startDate.plusDays(durationInDays);
    }
}