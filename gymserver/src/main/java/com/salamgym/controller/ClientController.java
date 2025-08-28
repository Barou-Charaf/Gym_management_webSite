package com.salamgym.controller;

import com.salamgym.dto.PasswordChangeRequest;
import com.salamgym.entity.Client;
import com.salamgym.entity.Gym;
import com.salamgym.service.ClientService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/clients")
public class ClientController {

    private final ClientService clientService;

    public ClientController(ClientService clientService) {
        this.clientService = clientService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Client> getAllClients() {
        return clientService.getAllClients();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Client> getClientById(@PathVariable Long id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isAdmin = auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        boolean isCoach = auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_COACH"));
        String requesterEmail = auth != null ? auth.getName() : null;

        var existingOpt = clientService.getClientById(id);
        if (existingOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        var existing = existingOpt.get();

        // Allow admin, coach, or the client themselves to view the profile
        if (!isAdmin && !isCoach && (requesterEmail == null || !requesterEmail.equals(existing.getEmail()))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return ResponseEntity.ok(existing);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createClient(
            @ModelAttribute Client client,
            @RequestParam(value = "profileImage", required = false) MultipartFile profileImage,
            @RequestParam(value = "profilePicture", required = false) MultipartFile profilePicture,
            @RequestParam(value = "membershipStartDate", required = false) String membershipStartDate,
            @RequestParam(value = "membershipEndDate", required = false) String membershipEndDate,
            @RequestParam(value = "membershipPrice", required = false) Double membershipPrice) {
        try {
            // Debug logging to verify parameters are received
            System.out.println("ClientController - Creating client with membership params:");
            System.out.println("Start Date: " + membershipStartDate);
            System.out.println("End Date: " + membershipEndDate);
            System.out.println("Price: " + membershipPrice);

            MultipartFile fileToUse = profileImage != null ? profileImage : profilePicture;
            Client saved = clientService.createClient(client, fileToUse, membershipStartDate, membershipEndDate,
                    membershipPrice);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createClientJson(@RequestBody Client client) {
        try {
            Client saved = clientService.createClient(client, null);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateClient(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String currentUserEmail = auth != null ? auth.getName() : null;
            boolean isAdmin = auth != null && auth.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

            var existingOpt = clientService.getClientById(id);
            if (existingOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Client not found");
            }
            Client existing = existingOpt.get();

            if (!isAdmin && (currentUserEmail == null || !existing.getEmail().equals(currentUserEmail))) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Not allowed to update this profile");
            }

            // Handle gymId update separately
            if (request.containsKey("gymId")) {
                Long gymId = null;
                Object gymIdObj = request.get("gymId");
                if (gymIdObj != null) {
                    if (gymIdObj instanceof Number) {
                        gymId = ((Number) gymIdObj).longValue();
                    } else if (gymIdObj instanceof String) {
                        gymId = Long.parseLong((String) gymIdObj);
                    }
                }
                Client saved = clientService.updateClientGym(id, gymId);
                return ResponseEntity.ok(saved);
            }

            // Handle regular client updates
            Client updatedClient = new Client();
            if (request.containsKey("firstName"))
                updatedClient.setFirstName((String) request.get("firstName"));
            if (request.containsKey("lastName"))
                updatedClient.setLastName((String) request.get("lastName"));
            if (request.containsKey("email"))
                updatedClient.setEmail((String) request.get("email"));
            if (request.containsKey("phoneNumber"))
                updatedClient.setPhoneNumber((String) request.get("phoneNumber"));
            if (request.containsKey("bio"))
                updatedClient.setBio((String) request.get("bio"));

            Client saved = clientService.updateClient(id, updatedClient);
            return ResponseEntity.ok(saved);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteClient(@PathVariable Long id) {
        clientService.deleteClient(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public ResponseEntity<?> getMyProfile(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Not authenticated");
        }
        String email = authentication.getName();
        return clientService.findByEmail(email)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @PutMapping("/{id}/password")
    public ResponseEntity<?> changeClientPassword(@PathVariable Long id,
            @RequestBody PasswordChangeRequest req) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String requesterEmail = auth != null ? auth.getName() : null;
            boolean isAdmin = auth != null && auth.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

            clientService.changePassword(id, requesterEmail, isAdmin, req.getCurrentPassword(), req.getNewPassword());
            return ResponseEntity.ok(Map.of("message", "Password changed"));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", ex.getMessage()));
        } catch (SecurityException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", ex.getMessage()));
        } catch (RuntimeException ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", ex.getMessage()));
        }
    }

    @PutMapping(path = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> updateClientMultipart(
            @PathVariable Long id,
            @ModelAttribute Client updatedClient,
            @RequestParam(value = "profileImage", required = false) MultipartFile profileImage,
            @RequestParam(value = "profilePicture", required = false) MultipartFile profilePicture,
            @RequestParam(value = "gymId", required = false) Long gymId) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String currentUserEmail = auth != null ? auth.getName() : null;
            boolean isAdmin = auth != null && auth.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

            var existingOpt = clientService.getClientById(id);
            if (existingOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Client not found");
            }
            Client existing = existingOpt.get();

            if (!isAdmin && (currentUserEmail == null || !existing.getEmail().equals(currentUserEmail))) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Not allowed to update this profile");
            }

            // Handle gym update from form data
            if (gymId != null) {
                updatedClient.setGym(new Gym());
                updatedClient.getGym().setId(gymId);
            }

            MultipartFile fileToUse = profileImage != null && !profileImage.isEmpty() ? profileImage : profilePicture;
            Client saved = clientService.updateClientWithImage(id, updatedClient, fileToUse);
            return ResponseEntity.ok(saved);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/me/membership-remaining-days")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<?> membershipRemainingDays() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Client me = clientService.findByEmail(auth.getName()).orElseThrow();
        if (me.getMembership() == null || me.getMembership().getEndDate() == null) {
            return ResponseEntity.ok(Map.of("remainingDays", null));
        }
        long days = ChronoUnit.DAYS.between(LocalDate.now(), me.getMembership().getEndDate());
        return ResponseEntity.ok(Map.of("remainingDays", days));
    }
}
