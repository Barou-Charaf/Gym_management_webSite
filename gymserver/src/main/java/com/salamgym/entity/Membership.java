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

    // Client ID to track membership history
    @Column(name = "client_id")
    private Long clientId;

    // start date of the membership (inclusive)
    private LocalDate startDate;

    // end date (exclusive or inclusive depending how you interpret it)
    private LocalDate endDate;

    // optional membership type (monthly, promo, etc.)
    private String type;

    // price of the membership
    private Double price;

    public void setPrice(double price) {
        this.price = price;
    }
}
