package com.salamgym.dto;

import lombok.Data;

@Data
public class CoachCreationRequest {
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String bio;
    private String specialties;
    private String certifications;
    private String services;
    private boolean acceptNewClients = true;
    private boolean active = true;
    private String password; // Optional, will be auto-generated if not provided
    private Long gymId; // Required
}
