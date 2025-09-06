package com.salamgym.dto;

import lombok.Data;
import jakarta.validation.constraints.Size;

@Data
public class ClientCreationRequest {
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;

    @Size(max = 1000, message = "Bio cannot exceed 1000 characters")
    private String bio;

    private String password; // Optional, will be auto-generated if not provided
    private Long gymId; // Required
}
