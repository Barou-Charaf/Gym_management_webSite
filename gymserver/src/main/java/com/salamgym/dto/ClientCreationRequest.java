package com.salamgym.dto;

import lombok.Data;

@Data
public class ClientCreationRequest {
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String bio;
    private String password; // Optional, will be auto-generated if not provided
    private Long gymId; // Required
}

