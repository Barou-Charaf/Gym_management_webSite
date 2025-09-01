package com.salamgym.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.DiscriminatorValue;
import lombok.Getter;
import lombok.Setter;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@Entity
@DiscriminatorValue("ADMIN")
@Getter
@Setter
@ToString
@EqualsAndHashCode(callSuper = true)
public class Admin extends User {

    public Admin() {
        super();
        this.setHiddenAdmin(true);
    }

    @Override
    public String getRole() {
        return "ADMIN";
    }
}