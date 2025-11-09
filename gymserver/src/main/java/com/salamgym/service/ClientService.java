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
import com.salamgym.entity.SignupRequest;
import com.salamgym.repository.SignupRequestRepository;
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
    private final SignupRequestRepository signupRequestRepository;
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
            SignupRequestRepository signupRequestRepository,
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
        this.signupRequestRepository = signupRequestRepository;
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

        // Ensure old membership (if any) is preserved and linked via clientId
        Membership oldMembership = client.getMembership();
        if (oldMembership != null && oldMembership.getClientId() == null) {
            oldMembership.setClientId(client.getId());
            membershipRepository.save(oldMembership);
        }

        // Create new membership
        Membership membership = new Membership();
        membership.setClientId(client.getId()); // Set the client ID for history tracking
        membership.setStartDate(startDate);
        membership.setEndDate(endDate);
        membership.setType("monthly");
        membership.setPrice(price);

        // Save membership first
        Membership savedMembership = membershipRepository.save(membership);
        logger.info("Created new membership with ID: " + savedMembership.getId() +
                ", Period: " + savedMembership.getStartDate() + " to " + savedMembership.getEndDate() +
                ", ClientId: " + savedMembership.getClientId());

        // Update client's membership without nulling previous one (no orphan removal)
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

    // Overloaded method with optional membership parameters
    public Client createClient(Client client, MultipartFile profileImage, String membershipStartDate,
            String membershipEndDate, Double membershipPrice) {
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

        // 4) Membership - Create with provided parameters or use defaults
        Membership membership = new Membership();

        // Use provided start date or default to today
        LocalDate startDate = LocalDate.now();
        if (membershipStartDate != null && !membershipStartDate.trim().isEmpty()) {
            try {
                startDate = LocalDate.parse(membershipStartDate);
            } catch (Exception e) {
                logger.warning(
                        "Invalid membership start date format: " + membershipStartDate + ", using default (today)");
            }
        }
        membership.setStartDate(startDate);

        // Use provided end date or default to start date + 1 month
        LocalDate endDate = startDate.plusDays(30);
        if (membershipEndDate != null && !membershipEndDate.trim().isEmpty()) {
            try {
                endDate = LocalDate.parse(membershipEndDate);
            } catch (Exception e) {
                logger.warning(
                        "Invalid membership end date format: " + membershipEndDate + ", using default (+1 month)");
            }
        }
        membership.setEndDate(endDate);

        // Use provided price or default to $100
        double price = 100.0;
        if (membershipPrice != null && membershipPrice > 0) {
            price = membershipPrice;
        }
        membership.setPrice(price);

        membership.setType("monthly");

        // 5) Defaults
        if (client.getRemainingCheckIns() <= 0) {
            client.setRemainingCheckIns(3);
        }

        // 6) Set createdAt timestamp
        // If admin provided a membership startDate (possibly in the past),
        // treat that as the client's real signup moment for analytics.
        if (client.getCreatedAt() == null) {
            if (membershipStartDate != null && !membershipStartDate.trim().isEmpty()) {
                client.setCreatedAt(startDate.atStartOfDay());
            } else {
                client.setCreatedAt(java.time.LocalDateTime.now());
            }
        }

        // 7) Save the client first to get the client ID
        Client savedClient = clientRepository.save(client);

        // 8) Set the clientId in membership and save it
        membership.setClientId(savedClient.getId());
        Membership savedMembership = membershipRepository.save(membership);

        // 9) Associate the membership with the client
        savedClient.setMembership(savedMembership);
        savedClient = clientRepository.save(savedClient);

        // 7) Send welcome email with login credentials
        try {
            System.out.println("Attempting to send welcome email to client: " + savedClient.getEmail());
            emailService.sendClientWelcomeEmail(
                    savedClient.getEmail(),
                    savedClient.getFirstName(),
                    savedClient.getEmail(),
                    rawPassword);
            System.out.println("Welcome email sent successfully to: " + savedClient.getEmail());
        } catch (Exception e) {
            System.err.println(
                    "Failed to send welcome email to client " + savedClient.getEmail() + ": " + e.getMessage());
            e.printStackTrace();
            // Don't fail the client creation if email fails
        }

        return savedClient;
    }

    // Backward-compatible method that uses default membership parameters
    public Client createClient(Client client, MultipartFile profileImage) {
        return createClient(client, profileImage, null, null, null);
    }

    // Migration method to set createdAt for existing clients based on their oldest
    // membership
    public void updateCreatedAtForExistingClients() {
        List<Client> clientsWithoutCreatedAt = clientRepository.findAll().stream()
                .filter(c -> c.getCreatedAt() == null)
                .collect(java.util.stream.Collectors.toList());

        for (Client client : clientsWithoutCreatedAt) {
            // Prefer earliest membership if available
            List<Membership> history = membershipRepository.findByClientIdOrderByStartDateAsc(client.getId());
            if (!history.isEmpty() && history.get(0).getStartDate() != null) {
                client.setCreatedAt(history.get(0).getStartDate().atStartOfDay());
            } else if (client.getMembership() != null && client.getMembership().getStartDate() != null) {
                client.setCreatedAt(client.getMembership().getStartDate().atStartOfDay());
            } else {
                client.setCreatedAt(java.time.LocalDateTime.now());
            }
            clientRepository.save(client);
            logger.info("Updated createdAt for client ID: " + client.getId() +
                    " to: " + client.getCreatedAt());
        }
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

    // CSV import: columns supported (header optional):
    // firstName,lastName,email,phoneNumber,gymId,startDate,endDate,price
    public int importClientsFromCsv(org.springframework.web.multipart.MultipartFile file) throws java.io.IOException {
        java.io.BufferedReader reader = new java.io.BufferedReader(
                new java.io.InputStreamReader(file.getInputStream()));
        String line;
        int created = 0;
        boolean first = true;
        while ((line = reader.readLine()) != null) {
            if (line.trim().isEmpty())
                continue;
            String[] parts = line.split(",");
            // Skip header row if present
            if (first && (parts[0].equalsIgnoreCase("firstName") || parts.length < 3)) {
                first = false;
                continue;
            }
            first = false;

            Client client = new Client();
            if (parts.length > 0)
                client.setFirstName(parts[0].trim());
            if (parts.length > 1)
                client.setLastName(parts[1].trim());
            if (parts.length > 2)
                client.setEmail(parts[2].trim());
            if (parts.length > 3)
                client.setPhoneNumber(parts[3].trim());
            if (parts.length > 4 && !parts[4].trim().isEmpty()) {
                Long gymIdParsed = Long.parseLong(parts[4].trim());
                Gym gym = gymRepository.findById(gymIdParsed).orElse(null);
                if (gym != null)
                    client.setGym(gym);
            }
            String startDateStr = parts.length > 5 ? parts[5].trim() : null;
            String endDateStr = parts.length > 6 ? parts[6].trim() : null;
            Double price = null;
            if (parts.length > 7 && !parts[7].trim().isEmpty()) {
                try {
                    price = Double.parseDouble(parts[7].trim());
                } catch (Exception ignore) {
                }
            }

            // Reuse existing creation flow
            createClient(client, null, startDateStr, endDateStr, price);
            created++;
        }
        return created;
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

        // Delete related signup request (if exists)
        Optional<SignupRequest> signupRequest = signupRequestRepository.findByEmail(client.getEmail());
        if (signupRequest.isPresent()) {
            signupRequestRepository.delete(signupRequest.get());
            logger.info("Deleted signup request for client email: " + client.getEmail());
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
