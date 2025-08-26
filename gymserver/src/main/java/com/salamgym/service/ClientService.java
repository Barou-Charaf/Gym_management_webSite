package com.salamgym.service;

import com.salamgym.entity.Client;
import com.salamgym.entity.Gym;
import com.salamgym.entity.Membership;
import com.salamgym.repository.ClientRepository;
import com.salamgym.repository.GymRepository;
import com.salamgym.repository.MembershipRepository;
import com.salamgym.repository.UserRepository;
import com.salamgym.service.EmailValidationService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.logging.Logger;
import com.salamgym.entity.Booking;
import com.salamgym.repository.BookingRepository;
import com.salamgym.entity.ChatMessage;
import com.salamgym.repository.ChatMessageRepository;
import com.salamgym.entity.Review;
import com.salamgym.repository.ReviewRepository;
import com.salamgym.service.EmailService;
import com.salamgym.service.FileStorageService;
import com.salamgym.service.NotificationService;

@Service
public class ClientService {

    private static final Logger logger = Logger.getLogger(ClientService.class.getName());

    private final ClientRepository clientRepository;
    private final MembershipRepository membershipRepository;
    private final UserRepository userRepository;
    private final GymRepository gymRepository;
    private final FileStorageService fileStorageService;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final EmailValidationService emailValidationService;
    private final BookingRepository bookingRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final ReviewRepository reviewRepository;
    private final NotificationService notificationService;

    public ClientService(ClientRepository clientRepository,
            MembershipRepository membershipRepository,
            UserRepository userRepository,
            GymRepository gymRepository,
            FileStorageService fileStorageService,
            PasswordEncoder passwordEncoder,
            EmailService emailService,
            EmailValidationService emailValidationService,
            BookingRepository bookingRepository,
            ChatMessageRepository chatMessageRepository,
            ReviewRepository reviewRepository,
            NotificationService notificationService) {
        this.clientRepository = clientRepository;
        this.membershipRepository = membershipRepository;
        this.userRepository = userRepository;
        this.gymRepository = gymRepository;
        this.fileStorageService = fileStorageService;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.emailValidationService = emailValidationService;
        this.bookingRepository = bookingRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.reviewRepository = reviewRepository;
        this.notificationService = notificationService;
    }

    public List<Client> getAllClients() {
        return clientRepository.findAll();
    }

    public Optional<Client> getClientById(Long id) {
        return clientRepository.findById(id);
    }

    public Optional<Client> findByEmail(String email) {
        return clientRepository.findByEmail(email);
    }

    public List<Client> findByGym(Long gymId) {
        return clientRepository.findByGym_Id(gymId);
    }

    public List<Client> searchByName(String name) {
        return clientRepository.searchByName(name);
    }

    public Client renewMembership(Long clientId, LocalDate startDate, LocalDate endDate, double price) {
        Client client = clientRepository.findById(clientId)
                .orElseThrow(() -> new RuntimeException("Client not found"));

        // Create new membership
        Membership membership = new Membership();
        membership.setStartDate(startDate);
        membership.setEndDate(endDate);
        membership.setType("monthly");
        membership.setPrice(price);

        // Save membership first
        Membership savedMembership = membershipRepository.save(membership);

        // Update client's membership
        client.setMembership(savedMembership);

        Client savedClient = clientRepository.save(client);

        // Create notification for membership renewal
        try {
            int durationMonths = (int) java.time.temporal.ChronoUnit.MONTHS.between(startDate, endDate);
            notificationService.createMembershipRenewedNotification(savedClient, "Monthly", durationMonths);
        } catch (Exception e) {
            // Don't fail the renewal if notification fails
            Logger.getLogger(ClientService.class.getName())
                    .warning("Failed to create membership renewal notification: " + e.getMessage());
        }

        return savedClient;
    }

    public Client createClient(Client client, MultipartFile profileImage) {
        // 0) Check if email already exists
        emailValidationService.validateEmailUniqueness(client.getEmail());

        // 1) Password: generate or encode
        String rawPassword = null;
        if (client.getPassword() == null || client.getPassword().isBlank()) {
            rawPassword = UUID.randomUUID().toString().replace("-", "").substring(0, 8);
            client.setPassword(passwordEncoder.encode(rawPassword));
        } else {
            rawPassword = client.getPassword();
            client.setPassword(passwordEncoder.encode(client.getPassword()));
        }

        // 2) Profile Picture
        if (profileImage != null && !profileImage.isEmpty()) {
            String storedPath = fileStorageService.saveProfilePicture(profileImage);
            client.setProfilePictureUrl(storedPath);
        }

        // 3) GYM – if the JSON / form contains gym.id we attach it
        // (client.getGym() is not null AND client.getGym().getId() is not null)
        if (client.getGym() != null && client.getGym().getId() != null) {
            Gym gym = gymRepository.findById(client.getGym().getId())
                    .orElseThrow(() -> new RuntimeException("Gym not found"));
            client.setGym(gym);
        }

        // 4) Membership - Always create a new membership with fixed price and dates
        Membership membership = new Membership();
        LocalDate startDate = LocalDate.now();
        membership.setStartDate(startDate);
        membership.setEndDate(startDate.plusMonths(1));
        membership.setType("monthly");
        membership.setPrice(100.0); // Fixed price as requested

        // Save the membership first
        Membership savedMembership = membershipRepository.save(membership);
        client.setMembership(savedMembership);

        // 5) Defaults
        if (client.getRemainingCheckIns() <= 0) {
            client.setRemainingCheckIns(3);
        }

        // 6) Save the client
        Client savedClient = clientRepository.save(client);

        // 7) Send welcome email with login credentials
        try {
            emailService.sendClientWelcomeEmail(
                    savedClient.getEmail(),
                    savedClient.getFirstName(),
                    savedClient.getEmail(),
                    rawPassword);
        } catch (Exception e) {
            logger.warning("Failed to send welcome email to client: " + e.getMessage());
            // Don't fail the client creation if email fails
        }

        return savedClient;
    }

    public Client updateClient(Long id, Client newData) {
        Client existing = clientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Client not found"));
        if (newData.getFirstName() != null)
            existing.setFirstName(newData.getFirstName());
        if (newData.getLastName() != null)
            existing.setLastName(newData.getLastName());
        if (newData.getBio() != null)
            existing.setBio(newData.getBio());
        if (newData.getPhoneNumber() != null)
            existing.setPhoneNumber(newData.getPhoneNumber());
        if (newData.getEmail() != null) {
            emailValidationService.validateEmailUniquenessForUpdate(newData.getEmail(), existing.getEmail());
            existing.setEmail(newData.getEmail());
        }

        // Handle gym update - check both gym object and gymId field
        if (newData.getGym() != null && newData.getGym().getId() != null) {
            Gym gym = gymRepository.findById(newData.getGym().getId())
                    .orElseThrow(() -> new RuntimeException("Gym not found"));
            existing.setGym(gym);
        }

        return clientRepository.save(existing);
    }

    // New method to handle gymId updates directly
    public Client updateClientGym(Long id, Long gymId) {
        Client existing = clientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Client not found"));

        if (gymId != null) {
            Gym gym = gymRepository.findById(gymId)
                    .orElseThrow(() -> new RuntimeException("Gym not found"));
            existing.setGym(gym);
        } else {
            existing.setGym(null); // Remove gym association
        }

        return clientRepository.save(existing);
    }

    // update with optional image - DOES NOT throw checked exceptions
    public Client updateClientWithImage(Long id, Client updatedClient, MultipartFile profileImage) {
        Client existing = clientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Client not found"));

        if (updatedClient.getFirstName() != null)
            existing.setFirstName(updatedClient.getFirstName());
        if (updatedClient.getLastName() != null)
            existing.setLastName(updatedClient.getLastName());
        if (updatedClient.getEmail() != null)
            existing.setEmail(updatedClient.getEmail());
        if (updatedClient.getPhoneNumber() != null)
            existing.setPhoneNumber(updatedClient.getPhoneNumber());
        if (updatedClient.getBio() != null)
            existing.setBio(updatedClient.getBio());

        // Handle gym update
        if (updatedClient.getGym() != null && updatedClient.getGym().getId() != null) {
            Gym gym = gymRepository.findById(updatedClient.getGym().getId())
                    .orElseThrow(() -> new RuntimeException("Gym not found"));
            existing.setGym(gym);
        }

        if (profileImage != null && !profileImage.isEmpty()) {
            String stored = fileStorageService.saveProfilePicture(profileImage); // may throw RuntimeException
            existing.setProfilePictureUrl(stored);
        }

        return clientRepository.save(existing);
    }

    public void deleteClient(Long id) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Client not found"));

        // Delete related reviews written by this client (reviewer)
        List<Review> reviewsByClient = reviewRepository.findByReviewer(client);
        if (!reviewsByClient.isEmpty()) {
            reviewRepository.deleteAll(reviewsByClient);
        }

        // Delete related bookings first
        List<Booking> bookings = bookingRepository.findByClient_Id(id);
        if (!bookings.isEmpty()) {
            bookingRepository.deleteAll(bookings);
        }

        // Delete related chat messages
        List<ChatMessage> chatMessages = chatMessageRepository.findByClientId(id);
        if (!chatMessages.isEmpty()) {
            chatMessageRepository.deleteAll(chatMessages);
        }

        // Now delete the client
        clientRepository.deleteById(id);
    }

    public List<Client> searchClientsByName(String name) {
        return clientRepository.searchByName(name);
    }

    /**
     * Change password:
     * - If isAdmin=true, admin can change without currentPassword (currentPassword
     * may be null)
     * - If not admin, currentPassword must match
     */
    public void changePassword(Long clientId, String requesterEmail, boolean isAdmin,
            String currentPassword, String newPassword) {
        if (newPassword == null || newPassword.isBlank()) {
            throw new IllegalArgumentException("New password must not be empty");
        }

        Client existing = clientRepository.findById(clientId)
                .orElseThrow(() -> new IllegalArgumentException("Client not found"));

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
        clientRepository.save(existing);

        try {
            if (emailService != null) {
                emailService.sendEmail(existing.getEmail(), "Your password changed",
                        "<p>Your password was changed successfully.</p>");
            }
        } catch (Exception ignore) {
        }
    }
}
