package com.salamgym.entity;

import jakarta.persistence.*;
import lombok.*;

import jakarta.persistence.DiscriminatorValue;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@DiscriminatorValue("CLIENT")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@NamedEntityGraph(name = "Client.withGymAndMembership", attributeNodes = {
        @NamedAttributeNode("gym"),
        @NamedAttributeNode("membership")
})
public class Client extends User {

    @Column(length = 1000)
    private String bio;
    private String profilePictureUrl;
    private int remainingCheckIns = 3;

    // Response-only delivery result for account creation; never stored or accepted from JSON.
    @Transient
    @com.fasterxml.jackson.annotation.JsonInclude(com.fasterxml.jackson.annotation.JsonInclude.Include.NON_NULL)
    @com.fasterxml.jackson.annotation.JsonProperty(access = com.fasterxml.jackson.annotation.JsonProperty.Access.READ_ONLY)
    private Boolean welcomeEmailSent;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "membership_id")
    private Membership membership;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "gym_id")
    private Gym gym;

    @Override
    public String getRole() {
        return "CLIENT";
    }

    /**
     * Convenience helper: returns the membership end date.
     * - If Membership has an explicit endDate (getEndDate()), returns it.
     * - Else if Membership has a startDate (getStartDate()), returns startDate + 1
     * month (membership fixed to 1 month).
     * - Else returns null.
     *
     * This method avoids needing scheduler/controller code to know membership
     * internals.
     */
    public LocalDate getMembershipEndDate() {
        if (this.membership == null)
            return null;

        // try explicit endDate
        try {
            LocalDate end = this.membership.getEndDate();
            if (end != null)
                return end;
        } catch (NoSuchMethodError | Exception ignore) {
            // if membership doesn't have getEndDate(), ignore and try startDate
        }

        try {
            LocalDate start = this.membership.getStartDate();
            if (start != null) {
                return start.plusMonths(1); // fixed 1-month membership
            }
        } catch (NoSuchMethodError | Exception ignore) {
            // nothing we can do
        }

        return null;
    }
}
