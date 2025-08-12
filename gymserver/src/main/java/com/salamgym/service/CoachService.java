package com.salamgym.service;

import com.salamgym.entity.Coach;
import com.salamgym.repository.CoachRepository;
import com.salamgym.repository.UserRepository;
import com.salamgym.util.PasswordGenerator;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

@Service
public class CoachService {

    private final CoachRepository coachRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final FileStorageService fileStorageService;

    public CoachService(CoachRepository coachRepository,
                        UserRepository userRepository,
                        PasswordEncoder passwordEncoder,
                        EmailService emailService,
                        FileStorageService fileStorageService) {
        this.coachRepository = coachRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.fileStorageService = fileStorageService;
    }

    public List<Coach> getAllCoaches() {
        return coachRepository.findAll();
    }

    public Optional<Coach> getCoachById(Long id) {
        return coachRepository.findById(id);
    }

public Coach createCoach(Coach coach, MultipartFile profileImage) throws IOException {
    // Email uniqueness check
    if (coach.getEmail() == null || coach.getEmail().isBlank()) {
        throw new RuntimeException("Email is required");
    }
    if (userRepository.findByEmail(coach.getEmail()).isPresent()) {
        throw new RuntimeException("Email already in use. Please choose another.");
    }

    // Handle profile picture using FileStorageService
    if (profileImage != null && !profileImage.isEmpty()) {
        String storedPath = fileStorageService.saveProfilePicture(profileImage);
        coach.setProfilePictureUrl(storedPath);
    }

    // If password not provided, generate one
    String plainPassword = coach.getPassword();
    boolean generated = false;
    if (plainPassword == null || plainPassword.isBlank()) {
        plainPassword = PasswordGenerator.generate(12);
        generated = true;
    }

    // Encode password and set
    coach.setPassword(passwordEncoder.encode(plainPassword));

    // Save to DB
    Coach savedCoach = coachRepository.save(coach);

    // Send email
    try {
        emailService.sendTemplateEmail(
            savedCoach.getEmail(),
            "Welcome to SalamGym",
            savedCoach.getFirstName(),
            savedCoach.getEmail(),
            plainPassword
        );
    } catch (Exception e) {
        e.printStackTrace();
    }

    return savedCoach;
}
    public Coach updateCoach(Long id, Coach updatedCoach) {
        return coachRepository.findById(id)
                .map(existing -> {
                    if (updatedCoach.getFirstName() != null) existing.setFirstName(updatedCoach.getFirstName());
                    if (updatedCoach.getLastName() != null) existing.setLastName(updatedCoach.getLastName());
                    if (updatedCoach.getEmail() != null) existing.setEmail(updatedCoach.getEmail());
                    if (updatedCoach.getPhoneNumber() != null) existing.setPhoneNumber(updatedCoach.getPhoneNumber());
                    if (updatedCoach.getBio() != null) existing.setBio(updatedCoach.getBio());
                    if (updatedCoach.getSpecialties() != null) existing.setSpecialties(updatedCoach.getSpecialties());
                    if (updatedCoach.getCertifications() != null) existing.setCertifications(updatedCoach.getCertifications());
                    if (updatedCoach.getServices() != null) existing.setServices(updatedCoach.getServices());
                    existing.setAcceptNewClients(updatedCoach.isAcceptNewClients());
                    existing.setActive(updatedCoach.isActive());
                    return coachRepository.save(existing);
                })
                .orElseThrow(() -> new RuntimeException("Coach not found"));
    }

    public void deleteCoach(Long id) {
        coachRepository.deleteById(id);
    }

    public List<Coach> searchCoachesByName(String name) {
        return coachRepository.searchByName(name);
    }


    public void changePassword(Long coachId, String requesterEmail, boolean isAdmin,
                           String currentPassword, String newPassword) {
    if (newPassword == null || newPassword.isBlank()) {
        throw new IllegalArgumentException("New password must not be empty");
    }

    Coach existing = coachRepository.findById(coachId)
            .orElseThrow(() -> new IllegalArgumentException("Coach not found"));

    if (!isAdmin) {
        if (requesterEmail == null || !requesterEmail.equals(existing.getEmail())) {
            throw new SecurityException("Not allowed to change this password");
        }
        if (currentPassword == null || currentPassword.isBlank()) {
            throw new IllegalArgumentException("Current password is required");
        }
        if (!passwordEncoder.matches(currentPassword, existing.getPassword())) {
            throw new SecurityException("Current password is incorrect");
        }
    }

    existing.setPassword(passwordEncoder.encode(newPassword));
    coachRepository.save(existing);

    try {
        emailService.sendEmail(existing.getEmail(), "Your password changed",
                "<p>Your password was changed successfully.</p>");
    } catch (Exception ignore) {}
}

}
