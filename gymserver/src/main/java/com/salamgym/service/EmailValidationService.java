package com.salamgym.service;

import com.salamgym.repository.AdminRepository;
import com.salamgym.repository.ClientRepository;
import com.salamgym.repository.CoachRepository;
import org.springframework.stereotype.Service;

@Service
public class EmailValidationService {

    private final ClientRepository clientRepository;
    private final CoachRepository coachRepository;
    private final AdminRepository adminRepository;

    public EmailValidationService(ClientRepository clientRepository,
            CoachRepository coachRepository,
            AdminRepository adminRepository) {
        this.clientRepository = clientRepository;
        this.coachRepository = coachRepository;
        this.adminRepository = adminRepository;
    }

    public void validateEmailUniqueness(String email) {
        if (email == null || email.isBlank()) {
            throw new RuntimeException("Email is required");
        }

        // Check if email already exists in clients
        if (clientRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email already exists for a client");
        }

        // Check if email already exists in coaches
        if (coachRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email already exists for a coach");
        }

        // Check if email already exists in admins
        if (adminRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email already exists for an admin");
        }
    }

    public void validateEmailUniquenessForUpdate(String email, String currentEmail) {
        if (email == null || email.isBlank()) {
            throw new RuntimeException("Email is required");
        }

        // If email is not changing, no need to validate
        if (email.equals(currentEmail)) {
            return;
        }

        // Check if the new email already exists
        if (clientRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email already exists for a client");
        }

        if (coachRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email already exists for a coach");
        }

        if (adminRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email already exists for an admin");
        }
    }
}
