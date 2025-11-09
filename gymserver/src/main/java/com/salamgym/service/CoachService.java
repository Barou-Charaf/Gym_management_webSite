package com.salamgym.service;

import com.salamgym.entity.Coach;
import com.salamgym.entity.Gym;
import com.salamgym.repository.CoachRepository;
import com.salamgym.repository.GymRepository;
import com.salamgym.repository.UserRepository;
import com.salamgym.repository.BookingRepository;
import com.salamgym.repository.ChatMessageRepository;
import com.salamgym.service.EmailValidationService;
import com.salamgym.util.PasswordGenerator;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.logging.Logger;
import com.salamgym.dto.CoachDTO;

@Service
public class CoachService {

    private static final Logger logger = Logger.getLogger(CoachService.class.getName());

    private final CoachRepository coachRepository;
    private final UserRepository userRepository;
    private final GymRepository gymRepository;
    private final BookingRepository bookingRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final FileStorageService fileStorageService;
    private final EmailValidationService emailValidationService;
    private final ReviewService reviewService;

    public CoachService(CoachRepository coachRepository, UserRepository userRepository,
            GymRepository gymRepository, BookingRepository bookingRepository,
            ChatMessageRepository chatMessageRepository, PasswordEncoder passwordEncoder,
            EmailService emailService, FileStorageService fileStorageService,
            EmailValidationService emailValidationService, ReviewService reviewService) {
        this.coachRepository = coachRepository;
        this.userRepository = userRepository;
        this.gymRepository = gymRepository;
        this.bookingRepository = bookingRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.fileStorageService = fileStorageService;
        this.emailValidationService = emailValidationService;
        this.reviewService = reviewService;
    }

    public List<Coach> getAllCoaches() {
        return coachRepository.findAll();
    }

    public List<CoachDTO> getAllCoachesDTO() {
        return coachRepository.findAll().stream()
                .map(CoachDTO::fromCoach)
                .collect(java.util.stream.Collectors.toList());
    }

    public Optional<Coach> getCoachById(Long id) {
        return coachRepository.findById(id);
    }

    public Optional<CoachDTO> getCoachByIdDTO(Long id) {
        return coachRepository.findById(id)
                .map(CoachDTO::fromCoach);
    }

    public Optional<Coach> findByEmail(String email) {
        return coachRepository.findByEmail(email);
    }

    public Long getCoachIdByEmail(String email) {
        return coachRepository.findByEmail(email)
                .map(Coach::getId)
                .orElseThrow(() -> new RuntimeException("Coach not found"));
    }

    public Coach createCoach(Coach coach, MultipartFile profileImage) throws IOException {
        emailValidationService.validateEmailUniqueness(coach.getEmail());

        // Handle gym assignment
        if (coach.getGym() != null && coach.getGym().getId() != null) {
            Gym gym = gymRepository.findById(coach.getGym().getId())
                    .orElseThrow(() -> new RuntimeException("Gym not found"));
            coach.setGym(gym);
        }

        if (profileImage != null && !profileImage.isEmpty()) {
            String storedPath = fileStorageService.saveProfilePicture(profileImage);
            coach.setProfilePictureUrl(storedPath);
        }

        String plainPassword = coach.getPassword();
        if (plainPassword == null || plainPassword.isBlank()) {
            plainPassword = UUID.randomUUID().toString().replace("-", "").substring(0, 8);
        }

        coach.setPassword(passwordEncoder.encode(plainPassword));
        Coach savedCoach = coachRepository.save(coach);

        // Send welcome email with new template
        try {
            System.out.println("Attempting to send welcome email to coach: " + savedCoach.getEmail());
            emailService.sendCoachWelcomeEmail(
                    savedCoach.getEmail(),
                    savedCoach.getFirstName(),
                    savedCoach.getEmail(),
                    plainPassword,
                    savedCoach.getGym() != null ? savedCoach.getGym().getId() : null);
            System.out.println("Welcome email sent successfully to: " + savedCoach.getEmail());
        } catch (Exception e) {
            System.err
                    .println("Failed to send welcome email to coach " + savedCoach.getEmail() + ": " + e.getMessage());
            e.printStackTrace();
            // Don't fail the coach creation if email fails
        }

        return savedCoach;
    }

    public Coach updateCoach(Long id, Coach updatedCoach) {
        return coachRepository.findById(id)
                .map(existing -> {
                    if (updatedCoach.getFirstName() != null)
                        existing.setFirstName(updatedCoach.getFirstName());
                    if (updatedCoach.getLastName() != null)
                        existing.setLastName(updatedCoach.getLastName());
                    if (updatedCoach.getEmail() != null) {
                        emailValidationService.validateEmailUniquenessForUpdate(updatedCoach.getEmail(),
                                existing.getEmail());
                        existing.setEmail(updatedCoach.getEmail());
                    }
                    if (updatedCoach.getPhoneNumber() != null)
                        existing.setPhoneNumber(updatedCoach.getPhoneNumber());
                    if (updatedCoach.getBio() != null)
                        existing.setBio(updatedCoach.getBio());
                    if (updatedCoach.getSpecialties() != null)
                        existing.setSpecialties(updatedCoach.getSpecialties());
                    if (updatedCoach.getCertifications() != null)
                        existing.setCertifications(updatedCoach.getCertifications());
                    if (updatedCoach.getServices() != null)
                        existing.setServices(updatedCoach.getServices());
                    existing.setAcceptNewClients(updatedCoach.isAcceptNewClients());
                    existing.setActive(updatedCoach.isActive());

                    // Handle gym update
                    if (updatedCoach.getGym() != null && updatedCoach.getGym().getId() != null) {
                        Gym gym = gymRepository.findById(updatedCoach.getGym().getId())
                                .orElseThrow(() -> new RuntimeException("Gym not found"));
                        existing.setGym(gym);
                    }

                    return coachRepository.save(existing);
                })
                .orElseThrow(() -> new RuntimeException("Coach not found"));
    }

    public Coach updateCoachWithImage(Long id, Coach updatedCoach, MultipartFile profileImage) throws IOException {
        return coachRepository.findById(id)
                .map(existing -> {
                    if (updatedCoach.getFirstName() != null)
                        existing.setFirstName(updatedCoach.getFirstName());
                    if (updatedCoach.getLastName() != null)
                        existing.setLastName(updatedCoach.getLastName());
                    if (updatedCoach.getEmail() != null) {
                        emailValidationService.validateEmailUniquenessForUpdate(updatedCoach.getEmail(),
                                existing.getEmail());
                        existing.setEmail(updatedCoach.getEmail());
                    }
                    if (updatedCoach.getPhoneNumber() != null)
                        existing.setPhoneNumber(updatedCoach.getPhoneNumber());
                    if (updatedCoach.getBio() != null)
                        existing.setBio(updatedCoach.getBio());
                    if (updatedCoach.getSpecialties() != null)
                        existing.setSpecialties(updatedCoach.getSpecialties());
                    if (updatedCoach.getCertifications() != null)
                        existing.setCertifications(updatedCoach.getCertifications());
                    if (updatedCoach.getServices() != null)
                        existing.setServices(updatedCoach.getServices());
                    existing.setAcceptNewClients(updatedCoach.isAcceptNewClients());
                    existing.setActive(updatedCoach.isActive());

                    if (profileImage != null && !profileImage.isEmpty()) {
                        String stored = fileStorageService.saveProfilePicture(profileImage);
                        existing.setProfilePictureUrl(stored);
                    }

                    // Handle gym update
                    if (updatedCoach.getGym() != null && updatedCoach.getGym().getId() != null) {
                        Gym gym = gymRepository.findById(updatedCoach.getGym().getId())
                                .orElseThrow(() -> new RuntimeException("Gym not found"));
                        existing.setGym(gym);
                    }

                    return coachRepository.save(existing);
                })
                .orElseThrow(() -> new RuntimeException("Coach not found"));
    }

    @Transactional
    public void deleteCoach(Long id) {
        // Check if coach exists
        coachRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Coach not found with id: " + id));

        // Delete related bookings first (to avoid foreign key constraint violation)
        bookingRepository.deleteByCoach_Id(id);

        // Delete related chat messages (to avoid foreign key constraint violation)
        chatMessageRepository.deleteByCoach_Id(id);

        // Now delete the coach (Reviews will be cascade deleted automatically)
        coachRepository.deleteById(id);
    }

    public List<Coach> searchCoachesByName(String name) {
        return coachRepository.searchByName(name);
    }

    // Get available coaches (acceptNewClients=true AND active=true)
    public List<Coach> getAvailableCoaches() {
        return coachRepository.findAll().stream()
                .filter(coach -> coach.isAcceptNewClients() && coach.isActive())
                .toList();
    }

    // Search coaches with filters
    public List<Coach> searchCoachesWithFilters(Long gymId, Double minRating, String name, String specialty) {
        List<Coach> coaches = getAvailableCoaches();

        // Filter by gym
        if (gymId != null) {
            coaches = coaches.stream()
                    .filter(coach -> coach.getGym() != null && coach.getGym().getId().equals(gymId))
                    .toList();
        }

        // Filter by minimum rating
        if (minRating != null) {
            coaches = coaches.stream()
                    .filter(coach -> coach.getAverageRating() != null && coach.getAverageRating() >= minRating)
                    .toList();
        }

        // Filter by name
        if (name != null && !name.trim().isEmpty()) {
            coaches = coaches.stream()
                    .filter(coach -> (coach.getFirstName() + " " + coach.getLastName())
                            .toLowerCase().contains(name.toLowerCase()))
                    .toList();
        }

        // Filter by specialty
        if (specialty != null && !specialty.trim().isEmpty()) {
            coaches = coaches.stream()
                    .filter(coach -> coach.getSpecialties() != null &&
                            coach.getSpecialties().toLowerCase().contains(specialty.toLowerCase()))
                    .toList();
        }

        return coaches;
    }

    // Update coach rating when reviews change
    public void updateCoachRating(Long coachId) {
        Optional<Coach> coachOpt = coachRepository.findById(coachId);
        if (coachOpt.isPresent()) {
            Coach coach = coachOpt.get();
            reviewService.updateCoachRating(coach);
        }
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
        } catch (Exception ignore) {
        }
    }

    // Get top rated coaches
    public List<Coach> getTopRatedCoaches(int limit) {
        return getAvailableCoaches().stream()
                .filter(coach -> coach.getAverageRating() != null && coach.getAverageRating() > 0)
                .sorted((c1, c2) -> Double.compare(c2.getAverageRating(), c1.getAverageRating()))
                .limit(limit)
                .toList();
    }
}
