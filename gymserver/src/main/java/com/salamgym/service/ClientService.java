package com.salamgym.service;

import com.salamgym.entity.Client;
import com.salamgym.repository.ClientRepository;
import com.salamgym.repository.UserRepository;
import com.salamgym.util.PasswordGenerator;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

@Service
public class ClientService {

    private final ClientRepository clientRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final FileStorageService fileStorageService;

    public ClientService(ClientRepository clientRepository,
                         UserRepository userRepository,
                         PasswordEncoder passwordEncoder,
                         EmailService emailService,
                         FileStorageService fileStorageService) {
        this.clientRepository = clientRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.fileStorageService = fileStorageService;
    }

    public List<Client> getAllClients() {
        return clientRepository.findAll();
    }

    public Optional<Client> getClientById(Long id) {
        return clientRepository.findById(id);
    }

public Client createClient(Client client, MultipartFile profileImage) throws IOException {
    // Email uniqueness check
    if (client.getEmail() == null || client.getEmail().isBlank()) {
        throw new RuntimeException("Email is required");
    }
    if (userRepository.findByEmail(client.getEmail()).isPresent()) {
        throw new RuntimeException("Email already in use. Please choose another.");
    }

    // Handle profile picture using FileStorageService
    if (profileImage != null && !profileImage.isEmpty()) {
        String storedPath = fileStorageService.saveProfilePicture(profileImage);
        client.setProfilePictureUrl(storedPath);
    }

    // If password not provided, generate one
    String plainPassword = client.getPassword();
    boolean generated = false;
    if (plainPassword == null || plainPassword.isBlank()) {
        plainPassword = PasswordGenerator.generate(12); // 12 chars, secure
        generated = true;
    }

    // Encode password and set
    client.setPassword(passwordEncoder.encode(plainPassword));

    // Save to DB
    Client savedClient = clientRepository.save(client);

    // Send email with credentials (if generated or even if provided)
    try {
        // prefer template email if your template exists and uses placeholders {firstName},{email},{password}
        emailService.sendTemplateEmail(
            savedClient.getEmail(),
            "Welcome to SalamGym",
            savedClient.getFirstName(),
            savedClient.getEmail(),
            plainPassword
        );
    } catch (Exception e) {
        // log but don't block creation if email fails
        e.printStackTrace();
    }

    return savedClient;
}

    public Client updateClient(Long id, Client updatedClient) {
        return clientRepository.findById(id)
                .map(existing -> {
                    if (updatedClient.getFirstName() != null) existing.setFirstName(updatedClient.getFirstName());
                    if (updatedClient.getLastName() != null) existing.setLastName(updatedClient.getLastName());
                    if (updatedClient.getEmail() != null) existing.setEmail(updatedClient.getEmail());
                    if (updatedClient.getPhoneNumber() != null) existing.setPhoneNumber(updatedClient.getPhoneNumber());
                    if (updatedClient.getBio() != null) existing.setBio(updatedClient.getBio());
                    return clientRepository.save(existing);
                })
                .orElseThrow(() -> new RuntimeException("Client not found"));
    }

    public void deleteClient(Long id) {
        clientRepository.deleteById(id);
    }

    public List<Client> searchClientsByName(String name) {
        return clientRepository.searchByName(name);
    }

    public void changePassword(Long clientId, String requesterEmail, boolean isAdmin,
                           String currentPassword, String newPassword) {
    if (newPassword == null || newPassword.isBlank()) {
        throw new IllegalArgumentException("New password must not be empty");
    }

    Client existing = clientRepository.findById(clientId)
            .orElseThrow(() -> new IllegalArgumentException("Client not found"));

    // Ownership check
    if (!isAdmin) {
        if (requesterEmail == null || !requesterEmail.equals(existing.getEmail())) {
            throw new SecurityException("Not allowed to change this password");
        }
        // verify current password
        if (currentPassword == null || currentPassword.isBlank()) {
            throw new IllegalArgumentException("Current password is required");
        }
        if (!passwordEncoder.matches(currentPassword, existing.getPassword())) {
            throw new SecurityException("Current password is incorrect");
        }
    }

    // encode and save
    existing.setPassword(passwordEncoder.encode(newPassword));
    clientRepository.save(existing);

    // Optional: notify user by email
    try {
        emailService.sendEmail(existing.getEmail(), "Your password changed",
                "<p>Your password was changed successfully.</p>");
    } catch (Exception ignore) {}
}

}
