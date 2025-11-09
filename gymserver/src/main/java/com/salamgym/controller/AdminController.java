package com.salamgym.controller;

import com.salamgym.entity.Client;
import com.salamgym.entity.Coach;
import com.salamgym.entity.Admin;
import com.salamgym.entity.Gym;
import com.salamgym.entity.Booking;
import com.salamgym.repository.ClientRepository;
import com.salamgym.repository.CoachRepository;
import com.salamgym.repository.BookingRepository;
import com.salamgym.repository.MembershipRepository;
import com.salamgym.dto.ClientCreationRequest;
import com.salamgym.dto.CoachCreationRequest;
import com.salamgym.service.ClientService;
import com.salamgym.service.CoachService;
import com.salamgym.service.AdminService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import com.salamgym.service.AttendanceService;
import com.salamgym.service.JwtSecretRotationService;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

@RestController
@RequestMapping("/admins")
public class AdminController {

    private final AdminService adminService;
    private final ClientService clientService;
    private final CoachService coachService;
    private final ClientRepository clientRepository;
    private final CoachRepository coachRepository;
    private final BookingRepository bookingRepository;
    private final AttendanceService attendanceService;
    private final JwtSecretRotationService jwtSecretRotationService;
    private final PasswordEncoder passwordEncoder;
    private final MembershipRepository membershipRepository;

    public AdminController(AdminService adminService, ClientService clientService, CoachService coachService,
            ClientRepository clientRepository, CoachRepository coachRepository, BookingRepository bookingRepository,
            AttendanceService attendanceService, JwtSecretRotationService jwtSecretRotationService,
            PasswordEncoder passwordEncoder, MembershipRepository membershipRepository) {
        this.adminService = adminService;
        this.clientService = clientService;
        this.coachService = coachService;
        this.clientRepository = clientRepository;
        this.coachRepository = coachRepository;
        this.bookingRepository = bookingRepository;
        this.attendanceService = attendanceService;
        this.jwtSecretRotationService = jwtSecretRotationService;
        this.passwordEncoder = passwordEncoder;
        this.membershipRepository = membershipRepository;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Admin> getAllAdmins() {
        return adminService.getAllAdmins();
    }

    // Create admin user (for initial setup - no auth required)
    @PostMapping("/create")
    public ResponseEntity<?> createAdmin(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String password = request.get("password");
            String firstName = request.get("firstName");
            String lastName = request.get("lastName");

            if (email == null || password == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email and password are required"));
            }

            // Check if admin already exists
            if (adminService.findByEmail(email).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Admin with this email already exists"));
            }

            // Create new admin
            Admin admin = new Admin();
            admin.setEmail(email);
            admin.setPassword(passwordEncoder.encode(password));
            admin.setFirstName(firstName != null ? firstName : "Admin");
            admin.setLastName(lastName != null ? lastName : "User");
            admin.setPhoneNumber(null);
            admin.setHiddenAdmin(true);

            Admin savedAdmin = adminService.createAdmin(admin);

            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                    "message", "Admin created successfully",
                    "email", savedAdmin.getEmail(),
                    "id", savedAdmin.getId()));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to create admin: " + e.getMessage()));
        }
    }

    // Metrics: totals and current month revenue
    @GetMapping("/metrics/summary")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> summary() {
        long totalClients = clientRepository.count();
        long totalCoaches = coachRepository.count();
        long activeMemberships = clientRepository.findAll().stream()
                .filter(c -> c.getMembership() != null && c.getMembership().getEndDate() != null
                        && !java.time.LocalDate.now().isAfter(c.getMembership().getEndDate()))
                .count();
        // current month revenue: sum actual prices of memberships started in current
        // month
        java.time.LocalDate now = java.time.LocalDate.now();
        java.time.YearMonth ym = java.time.YearMonth.of(now.getYear(), now.getMonth());
        double revenueThisMonth = clientRepository.findAll().stream()
                .filter(c -> c.getMembership() != null && c.getMembership().getStartDate() != null)
                .filter(c -> java.time.YearMonth.from(c.getMembership().getStartDate()).equals(ym))
                .mapToDouble(c -> c.getMembership().getPrice() != null ? c.getMembership().getPrice() : 0.0)
                .sum();
        return ResponseEntity.ok(java.util.Map.of(
                "totalClients", totalClients,
                "totalCoaches", totalCoaches,
                "activeMemberships", activeMemberships,
                "revenueThisMonth", revenueThisMonth));
    }

    // Monthly performance for a specific year: client signups and actual revenue
    @GetMapping("/metrics/monthly-overview")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> monthlyOverview(@RequestParam(value = "year", required = false) Integer year) {
        // Use current year if no year specified
        int targetYear = year != null ? year : java.time.LocalDate.now().getYear();

        java.util.List<java.util.Map<String, Object>> out = new java.util.ArrayList<>();

        // Get data for all 12 months of the specified year
        for (int month = 1; month <= 12; month++) {
            java.time.YearMonth ym = java.time.YearMonth.of(targetYear, month);

            // Get clients who actually SIGNED UP in that YearMonth (using createdAt),
            // with fallback to earliest membership startDate if createdAt missing
            java.util.List<Client> signupClients = clientRepository.findAll().stream()
                    .filter(c -> {
                        if (c.getCreatedAt() != null) {
                            return java.time.YearMonth.from(c.getCreatedAt()).equals(ym);
                        }
                        // fallback: earliest membership
                        try {
                            java.util.List<com.salamgym.entity.Membership> hist = membershipRepository
                                    .findByClientIdOrderByStartDateAsc(c.getId());
                            if (!hist.isEmpty() && hist.get(0).getStartDate() != null) {
                                return java.time.YearMonth.from(hist.get(0).getStartDate()).equals(ym);
                            }
                        } catch (Exception ignore) {
                        }
                        return false;
                    })
                    .collect(java.util.stream.Collectors.toList());

            long newClients = signupClients.size();

            // Get revenue from ALL memberships that started in that YearMonth (including
            // renewals)
            java.time.LocalDate monthStart = ym.atDay(1);
            java.time.LocalDate monthEnd = ym.atEndOfMonth().plusDays(1);
            double revenue = membershipRepository.findByStartDateBetween(monthStart, monthEnd).stream()
                    .mapToDouble(m -> m.getPrice() != null ? m.getPrice() : 0.0)
                    .sum();

            java.util.Map<String, Object> row = new java.util.LinkedHashMap<>();
            row.put("year", ym.getYear());
            row.put("month", ym.getMonthValue());
            row.put("newClients", newClients);
            row.put("revenue", revenue);
            out.add(row);
        }
        return ResponseEntity.ok(out);
    }

    // Bookings: list/filter/search/summary
    @GetMapping("/bookings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> adminBookings(@RequestParam(required = false) String status,
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to,
            @RequestParam(required = false) String coachName,
            @RequestParam(required = false) String clientName) {
        java.util.List<Booking> bookings = bookingRepository.findAll();
        java.time.format.DateTimeFormatter f = java.time.format.DateTimeFormatter.ISO_DATE_TIME;
        if (status != null)
            bookings = bookings.stream().filter(b -> status.equalsIgnoreCase(b.getStatus())).toList();
        if (from != null) {
            java.time.LocalDateTime d = java.time.LocalDateTime.parse(from, f);
            bookings = bookings.stream()
                    .filter(b -> b.getServiceDateTime() != null && !b.getServiceDateTime().isBefore(d)).toList();
        }
        if (to != null) {
            java.time.LocalDateTime d = java.time.LocalDateTime.parse(to, f);
            bookings = bookings.stream()
                    .filter(b -> b.getServiceDateTime() != null && !b.getServiceDateTime().isAfter(d)).toList();
        }
        if (coachName != null && !coachName.isBlank()) {
            String q = coachName.toLowerCase();
            bookings = bookings.stream().filter(b -> (b.getCoach() != null
                    && ((b.getCoach().getFirstName() + " " + b.getCoach().getLastName()).toLowerCase().contains(q))))
                    .toList();
        }
        if (clientName != null && !clientName.isBlank()) {
            String q = clientName.toLowerCase();
            bookings = bookings.stream().filter(b -> (b.getClient() != null
                    && ((b.getClient().getFirstName() + " " + b.getClient().getLastName()).toLowerCase().contains(q))))
                    .toList();
        }
        return ResponseEntity.ok(bookings);
    }

    @GetMapping("/bookings/summary")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> bookingsSummary() {
        java.util.List<Booking> bookings = bookingRepository.findAll();
        long total = bookings.size();
        long confirmed = bookings.stream().filter(b -> Booking.STATUS_ACCEPTED.equals(b.getStatus())).count();
        long pending = bookings.stream().filter(b -> Booking.STATUS_PENDING.equals(b.getStatus())).count();
        long cancelled = bookings.stream().filter(b -> Booking.STATUS_CANCELLED.equals(b.getStatus())).count();
        return ResponseEntity.ok(java.util.Map.of(
                "total", total,
                "confirmed", confirmed,
                "pending", pending,
                "cancelled", cancelled));
    }

    @GetMapping("/bookings/upcoming")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> upcomingBookings() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        java.util.List<Booking> bookings = bookingRepository.findAll().stream()
                .filter(b -> Booking.STATUS_ACCEPTED.equals(b.getStatus()))
                .filter(b -> b.getServiceDateTime() != null && b.getServiceDateTime().isAfter(now))
                .sorted(java.util.Comparator.comparing(Booking::getServiceDateTime))
                .toList();
        return ResponseEntity.ok(bookings);
    }

    // Client search/filter and membership
    @GetMapping("/clients/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> adminClientSearch(@RequestParam(required = false) String name,
            @RequestParam(required = false) String firstName,
            @RequestParam(required = false) String lastName,
            @RequestParam(required = false) Long clientId,
            @RequestParam(required = false) Long gymId,
            @RequestParam(required = false) String email) {
        java.util.List<Client> base = clientRepository.findAll();

        // Search by client ID (exact match)
        if (clientId != null) {
            base = base.stream().filter(c -> clientId.equals(c.getId())).toList();
        }

        // Search by name (existing functionality)
        if (name != null && !name.isBlank()) {
            base = clientRepository.searchByName(name);
        }

        // Search by first name
        if (firstName != null && !firstName.isBlank()) {
            base = base.stream().filter(c -> c.getFirstName() != null &&
                    c.getFirstName().toLowerCase().contains(firstName.toLowerCase())).toList();
        }

        // Search by last name
        if (lastName != null && !lastName.isBlank()) {
            base = base.stream().filter(c -> c.getLastName() != null &&
                    c.getLastName().toLowerCase().contains(lastName.toLowerCase())).toList();
        }

        // Filter by gym
        if (gymId != null) {
            base = base.stream().filter(c -> c.getGym() != null && gymId.equals(c.getGym().getId())).toList();
        }

        // Filter by email
        if (email != null && !email.isBlank()) {
            base = base.stream().filter(c -> email.equalsIgnoreCase(c.getEmail())).toList();
        }

        return ResponseEntity.ok(base);
    }

    // Coach metrics
    @GetMapping("/metrics/coaches")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> coachMetrics() {
        long activeCoaches = coachRepository.findAll().stream().filter(Coach::isActive).count();
        java.time.YearMonth now = java.time.YearMonth.now();
        long newCoachesThisMonth = coachRepository.findAll().stream()
                .filter(c -> c.getCreatedAt() != null)
                .filter(c -> java.time.YearMonth.from(c.getCreatedAt()).equals(now))
                .count();
        return ResponseEntity.ok(java.util.Map.of(
                "activeCoaches", activeCoaches,
                "newCoachesThisMonth", newCoachesThisMonth));
    }

    // Membership renewal
    @PostMapping("/clients/{clientId}/renew-membership")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> renewMembership(@PathVariable Long clientId,
            @RequestBody java.util.Map<String, Object> request) {
        try {
            Client client = clientRepository.findById(clientId)
                    .orElseThrow(() -> new RuntimeException("Client not found"));
            String startDateStr = (String) request.get("startDate");
            String endDateStr = (String) request.get("endDate");
            Object priceObj = request.get("price");

            java.time.LocalDate startDate = java.time.LocalDate.parse(startDateStr);
            java.time.LocalDate endDate = java.time.LocalDate.parse(endDateStr);
            double price = 100.0; // Default price

            // Parse price from request, handle both String and Number types
            if (priceObj != null) {
                if (priceObj instanceof String) {
                    price = Double.parseDouble((String) priceObj);
                } else if (priceObj instanceof Number) {
                    price = ((Number) priceObj).doubleValue();
                }
            }

            clientService.renewMembership(clientId, startDate, endDate, price);
            return ResponseEntity.ok(java.util.Map.of("message", "Membership renewed successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(java.util.Map.of("error", e.getMessage()));
        }
    }

    // Client membership history
    @GetMapping("/clients/{clientId}/membership-history")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getClientMembershipHistory(@PathVariable Long clientId) {
        try {
            java.util.List<com.salamgym.entity.Membership> membershipHistory = membershipRepository
                    .findByClientIdOrderByStartDateDesc(clientId);
            return ResponseEntity.ok(membershipHistory);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(java.util.Map.of("error", e.getMessage()));
        }
    }

    // Migrate existing clients to have createdAt timestamps
    @PostMapping("/migrate/client-created-at")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> migrateClientCreatedAt() {
        try {
            clientService.updateCreatedAtForExistingClients();
            return ResponseEntity.ok(java.util.Map.of("message", "Migration completed successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(java.util.Map.of("error", e.getMessage()));
        }
    }

    // Client membership info
    @GetMapping("/clients/{clientId}/membership")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getClientMembership(@PathVariable Long clientId) {
        try {
            Client client = clientRepository.findById(clientId)
                    .orElseThrow(() -> new RuntimeException("Client not found"));
            if (client.getMembership() == null) {
                return ResponseEntity.ok(java.util.Map.of("message", "No membership found"));
            }
            java.time.LocalDate now = java.time.LocalDate.now();
            long remainingDays = java.time.temporal.ChronoUnit.DAYS.between(now, client.getMembership().getEndDate());
            boolean isExpired = client.getMembership().getEndDate().isBefore(now);
            return ResponseEntity.ok(java.util.Map.of(
                    "membership", client.getMembership(),
                    "remainingDays", remainingDays,
                    "isExpired", isExpired,
                    "expirationDate", client.getMembership().getEndDate()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(java.util.Map.of("error", e.getMessage()));
        }
    }

    // Create attendance for client
    @PostMapping("/clients/{clientId}/attendance")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createAttendance(@PathVariable Long clientId) {
        try {
            Client client = clientRepository.findById(clientId)
                    .orElseThrow(() -> new RuntimeException("Client not found"));
            com.salamgym.entity.Attendance attendance = new com.salamgym.entity.Attendance();
            attendance.setUserId(clientId);
            attendance.setUserFirstName(client.getFirstName());
            attendance.setUserLastName(client.getLastName());
            attendance.setCheckedAt(java.time.LocalDateTime.now());
            // TODO: Set recordedByAdminId from current admin context
            com.salamgym.entity.Attendance saved = attendanceService.create(attendance);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(java.util.Map.of("error", e.getMessage()));
        }
    }

    // Get client attendance history
    @GetMapping("/clients/{clientId}/attendance")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getClientAttendance(@PathVariable Long clientId) {
        try {
            java.util.List<com.salamgym.entity.Attendance> attendances = attendanceService.getByUser(clientId);
            return ResponseEntity.ok(attendances);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(java.util.Map.of("error", e.getMessage()));
        }
    }

    // JWT Secret Management
    @PostMapping("/jwt/rotate-secret")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> rotateJwtSecret() {
        try {
            jwtSecretRotationService.manualRotateSecret();
            return ResponseEntity.ok(java.util.Map.of("message", "JWT secret rotated successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(java.util.Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/jwt/secret-status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getJwtSecretStatus() {
        try {
            String secretHash = jwtSecretRotationService.getCurrentSecretHash();
            return ResponseEntity.ok(java.util.Map.of(
                    "secretHash", secretHash,
                    "message", "JWT secret is active and secure"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(java.util.Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Admin> getAdminById(@PathVariable Long id) {
        return adminService.getAdminById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @PostMapping(value = "/clients", consumes = { "multipart/form-data" })
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createClientMultipart(
            @ModelAttribute Client client,
            @RequestParam(value = "gymId", required = true) Long gymId,
            @RequestParam(value = "profileImage", required = false) MultipartFile profileImage,
            @RequestParam(value = "profilePicture", required = false) MultipartFile profilePicture,
            @RequestParam(value = "membershipStartDate", required = false) String membershipStartDate,
            @RequestParam(value = "membershipEndDate", required = false) String membershipEndDate,
            @RequestParam(value = "membershipPrice", required = false) Double membershipPrice) {
        try {
            // Set the gym for the client
            Gym gym = new Gym();
            gym.setId(gymId);
            client.setGym(gym);

            MultipartFile fileToUse = profileImage != null ? profileImage : profilePicture;

            // Pass optional membership parameters to the service
            Client saved = clientService.createClient(client, fileToUse, membershipStartDate, membershipEndDate,
                    membershipPrice);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping(value = "/clients", consumes = "application/json")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createClientJson(@RequestBody ClientCreationRequest request) {
        try {
            // Validate gymId is provided
            if (request.getGymId() == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "gymId is required"));
            }

            // Convert DTO to Client entity
            Client client = new Client();
            client.setFirstName(request.getFirstName());
            client.setLastName(request.getLastName());
            client.setEmail(request.getEmail());
            client.setPhoneNumber(request.getPhoneNumber());
            client.setBio(request.getBio());
            client.setPassword(request.getPassword());

            // Set the gym for the client
            Gym gym = new Gym();
            gym.setId(request.getGymId());
            client.setGym(gym);

            // Create client with default membership parameters (1 month from now)
            Client saved = clientService.createClient(client, null, null, null, null);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/clients/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteClient(@PathVariable Long id) {
        clientService.deleteClient(id);
        return ResponseEntity.noContent().build();
    }

    // Bulk import clients from CSV (multipart upload)
    @PostMapping(value = "/clients/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> importClients(@RequestPart("file") MultipartFile file) {
        try {
            int created = clientService.importClientsFromCsv(file);
            return ResponseEntity.ok(Map.of("created", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    // Admin update client with form-data
    @PutMapping(value = "/clients/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateClientMultipart(
            @PathVariable Long id,
            @ModelAttribute Client client,
            @RequestParam(value = "gymId", required = false) Long gymId,
            @RequestParam(value = "profileImage", required = false) MultipartFile profileImage,
            @RequestParam(value = "profilePicture", required = false) MultipartFile profilePicture) {
        try {
            // Handle gym update
            if (gymId != null) {
                Gym gym = new Gym();
                gym.setId(gymId);
                client.setGym(gym);
            }

            MultipartFile fileToUse = profileImage != null ? profileImage : profilePicture;
            Client saved = clientService.updateClientWithImage(id, client, fileToUse);
            return ResponseEntity.ok(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    // Admin update client with JSON
    @PutMapping(value = "/clients/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateClientJson(@PathVariable Long id, @RequestBody ClientCreationRequest request) {
        try {
            // Convert DTO to Client entity
            Client client = new Client();
            client.setFirstName(request.getFirstName());
            client.setLastName(request.getLastName());
            client.setEmail(request.getEmail());
            client.setPhoneNumber(request.getPhoneNumber());
            client.setBio(request.getBio());
            client.setPassword(request.getPassword());

            // Handle gym update
            if (request.getGymId() != null) {
                Gym gym = new Gym();
                gym.setId(request.getGymId());
                client.setGym(gym);
            }

            Client saved = clientService.updateClient(id, client);
            return ResponseEntity.ok(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping(value = "/coaches", consumes = { "multipart/form-data" })
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createCoachMultipart(
            @ModelAttribute Coach coach,
            @RequestParam(value = "gymId", required = true) Long gymId,
            @RequestParam(value = "profileImage", required = false) MultipartFile profileImage,
            @RequestParam(value = "profilePicture", required = false) MultipartFile profilePicture) {
        try {
            // Set the gym for the coach
            Gym gym = new Gym();
            gym.setId(gymId);
            coach.setGym(gym);

            MultipartFile fileToUse = profileImage != null ? profileImage : profilePicture;
            Coach saved = coachService.createCoach(coach, fileToUse);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to process file: " + e.getMessage()));
        }
    }

    @PostMapping(value = "/coaches", consumes = "application/json")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createCoachJson(@RequestBody CoachCreationRequest request) {
        try {
            // Validate gymId is provided
            if (request.getGymId() == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "gymId is required"));
            }

            // Convert DTO to Coach entity
            Coach coach = new Coach();
            coach.setFirstName(request.getFirstName());
            coach.setLastName(request.getLastName());
            coach.setEmail(request.getEmail());
            coach.setPhoneNumber(request.getPhoneNumber());
            coach.setBio(request.getBio());
            coach.setSpecialties(request.getSpecialties());
            coach.setCertifications(request.getCertifications());
            coach.setServices(request.getServices());
            coach.setAcceptNewClients(request.isAcceptNewClients());
            coach.setActive(request.isActive());
            coach.setPassword(request.getPassword());

            // Set the gym for the coach
            Gym gym = new Gym();
            gym.setId(request.getGymId());
            coach.setGym(gym);

            Coach saved = coachService.createCoach(coach, null);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to process request: " + e.getMessage()));
        }
    }

    @DeleteMapping("/coaches/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCoach(@PathVariable Long id) {
        coachService.deleteCoach(id);
        return ResponseEntity.noContent().build();
    }

    // Admin update coach with form-data
    @PutMapping(value = "/coaches/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateCoachMultipart(
            @PathVariable Long id,
            @ModelAttribute Coach coach,
            @RequestParam(value = "gymId", required = false) Long gymId,
            @RequestParam(value = "profileImage", required = false) MultipartFile profileImage,
            @RequestParam(value = "profilePicture", required = false) MultipartFile profilePicture) {
        try {
            // Handle gym update
            if (gymId != null) {
                Gym gym = new Gym();
                gym.setId(gymId);
                coach.setGym(gym);
            }

            MultipartFile fileToUse = profileImage != null ? profileImage : profilePicture;
            Coach saved = coachService.updateCoachWithImage(id, coach, fileToUse);
            return ResponseEntity.ok(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to process file: " + e.getMessage()));
        }
    }

    // Admin update coach with JSON
    @PutMapping(value = "/coaches/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateCoachJson(@PathVariable Long id, @RequestBody CoachCreationRequest request) {
        try {
            // Convert DTO to Coach entity
            Coach coach = new Coach();
            coach.setFirstName(request.getFirstName());
            coach.setLastName(request.getLastName());
            coach.setEmail(request.getEmail());
            coach.setPhoneNumber(request.getPhoneNumber());
            coach.setBio(request.getBio());
            coach.setSpecialties(request.getSpecialties());
            coach.setCertifications(request.getCertifications());
            coach.setServices(request.getServices());
            coach.setAcceptNewClients(request.isAcceptNewClients());
            coach.setActive(request.isActive());
            coach.setPassword(request.getPassword());

            // Handle gym update
            if (request.getGymId() != null) {
                Gym gym = new Gym();
                gym.setId(request.getGymId());
                coach.setGym(gym);
            }

            Coach saved = coachService.updateCoach(id, coach);
            return ResponseEntity.ok(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/coaches/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Coach>> searchCoachesAdmin(@RequestParam String name) {
        List<Coach> result = coachService.searchCoachesByName(name);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> searchAllUsers(@RequestParam String name) {
        java.util.List<Client> clients = clientRepository.searchByName(name);
        java.util.List<Coach> coaches = coachRepository.searchByName(name);
        java.util.Map<String, Object> result = new java.util.HashMap<>();
        result.put("clients", clients);
        result.put("coaches", coaches);
        return ResponseEntity.ok(result);
    }

    // Admin password change
    @PutMapping("/change-password")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> changeAdminPassword(@RequestBody java.util.Map<String, String> request,
            Authentication authentication) {
        try {
            String currentPassword = request.get("currentPassword");
            String newPassword = request.get("newPassword");

            if (currentPassword == null || newPassword == null || currentPassword.isEmpty() || newPassword.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(java.util.Map.of("error", "Current password and new password are required"));
            }

            // Get admin by email
            String adminEmail = authentication.getName();
            java.util.Optional<Admin> adminOpt = adminService.findByEmail(adminEmail);

            if (adminOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(java.util.Map.of("error", "Admin not found"));
            }

            Admin admin = adminOpt.get();

            // Verify current password
            if (!passwordEncoder.matches(currentPassword, admin.getPassword())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(java.util.Map.of("error", "Current password is incorrect"));
            }

            // Update password
            admin.setPassword(passwordEncoder.encode(newPassword));
            adminService.updateAdmin(admin.getId(), admin);

            return ResponseEntity.ok(java.util.Map.of("message", "Password changed successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(java.util.Map.of("error", e.getMessage()));
        }
    }

    // Get expiring memberships (next 7 days)
    @GetMapping("/expiring-memberships")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getExpiringMemberships() {
        try {
            java.time.LocalDate now = java.time.LocalDate.now();
            java.time.LocalDate sevenDaysFromNow = now.plusDays(7);

            List<Client> allClients = clientRepository.findAll();
            List<Map<String, Object>> expiringClients = allClients.stream()
                    .filter(c -> c.getMembership() != null && c.getMembership().getEndDate() != null)
                    .filter(c -> {
                        java.time.LocalDate endDate = c.getMembership().getEndDate();
                        return !endDate.isBefore(now) && !endDate.isAfter(sevenDaysFromNow);
                    })
                    .sorted((c1, c2) -> c1.getMembership().getEndDate().compareTo(c2.getMembership().getEndDate()))
                    .limit(3) // Return only the 3 most urgent
                    .map(c -> {
                        Map<String, Object> clientInfo = new java.util.HashMap<>();
                        clientInfo.put("id", c.getId());
                        clientInfo.put("firstName", c.getFirstName());
                        clientInfo.put("lastName", c.getLastName());
                        clientInfo.put("email", c.getEmail());
                        clientInfo.put("expiryDate", c.getMembership().getEndDate().toString());
                        clientInfo.put("daysUntilExpiry",
                                java.time.temporal.ChronoUnit.DAYS.between(now, c.getMembership().getEndDate()));
                        return clientInfo;
                    })
                    .collect(java.util.stream.Collectors.toList());

            return ResponseEntity.ok(expiringClients);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to fetch expiring memberships: " + e.getMessage()));
        }
    }
}
