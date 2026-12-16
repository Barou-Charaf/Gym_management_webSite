package com.salamgym.controller;

import com.salamgym.security.JwtUtil;
import com.salamgym.security.CustomUserDetailsService;
import com.salamgym.service.EmailService;
import com.salamgym.service.ClientService;
import com.salamgym.service.CoachService;
import com.salamgym.service.AdminService;
import com.salamgym.entity.Client;
import com.salamgym.entity.Coach;
import com.salamgym.entity.Admin;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.time.LocalDateTime;
import java.util.Random;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final JwtUtil jwtUtil;
    private final EmailService emailService;
    private final ClientService clientService;
    private final CoachService coachService;
    private final AdminService adminService;
    private final PasswordEncoder passwordEncoder;

    // Verification code storage (email -> VerificationData)
    private final Map<String, VerificationData> verificationCodes = new ConcurrentHashMap<>();
    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1);
    private final Random random = new Random();

    // Inner class to store verification data
    private static class VerificationData {
        String code;
        LocalDateTime expiryTime;
        int attempts;

        VerificationData(String code, LocalDateTime expiryTime) {
            this.code = code;
            this.expiryTime = expiryTime;
            this.attempts = 0;
        }
    }

    public AuthController(AuthenticationManager authenticationManager,
            CustomUserDetailsService userDetailsService,
            JwtUtil jwtUtil,
            EmailService emailService,
            ClientService clientService,
            CoachService coachService,
            AdminService adminService,
            PasswordEncoder passwordEncoder) {
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.jwtUtil = jwtUtil;
        this.emailService = emailService;
        this.clientService = clientService;
        this.coachService = coachService;
        this.adminService = adminService;
        this.passwordEncoder = passwordEncoder;

        // Clean up expired verification codes every 5 minutes
        scheduler.scheduleAtFixedRate(this::cleanupExpiredCodes, 5, 5, TimeUnit.MINUTES);
    }

    private void cleanupExpiredCodes() {
        LocalDateTime now = LocalDateTime.now();
        verificationCodes.entrySet().removeIf(entry -> entry.getValue().expiryTime.isBefore(now));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String password = request.get("password");

            if (email == null || email.isBlank() || password == null || password.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email and password are required"));
            }
            email = email.trim();

            Authentication auth = new UsernamePasswordAuthenticationToken(email, password);
            authenticationManager.authenticate(auth); // will throw on failure

            UserDetails userDetails = userDetailsService.loadUserByUsername(email);

            // get single authority and strip ROLE_ prefix
            String authority = userDetails.getAuthorities().iterator().hasNext()
                    ? userDetails.getAuthorities().iterator().next().getAuthority()
                    : "ROLE_USER";
            String role = authority.replace("ROLE_", "");

            String token = jwtUtil.generateToken(userDetails.getUsername(), role);

            // Get user ID based on role
            Long userId = null;
            if ("CLIENT".equals(role)) {
                var clientOpt = clientService.findByEmail(userDetails.getUsername());
                if (clientOpt.isPresent()) {
                    userId = clientOpt.get().getId();
                }
            } else if ("COACH".equals(role)) {
                var coachOpt = coachService.findByEmail(userDetails.getUsername());
                if (coachOpt.isPresent()) {
                    userId = coachOpt.get().getId();
                }
            } else if ("ADMIN".equals(role)) {
                var adminOpt = adminService.findByEmail(userDetails.getUsername());
                if (adminOpt.isPresent()) {
                    userId = adminOpt.get().getId();
                }
            }

            return ResponseEntity.ok(Map.of(
                    "token", token,
                    "userId", userId,
                    "email", userDetails.getUsername(),
                    "role", role));
        } catch (AuthenticationException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Incorrect email or password"));
        } catch (Exception ex) {
            org.slf4j.LoggerFactory.getLogger(AuthController.class).error("Login failed due to a server error", ex);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Login is unavailable right now. Please try again shortly."));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        try {
            // In a JWT-based system, logout is typically handled client-side
            // by removing the token from storage. The server doesn't need to do anything.
            // However, we can implement token blacklisting here if needed in the future.
            return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", ex.getMessage()));
        }
    }

    @PostMapping("/request-reset")
    public ResponseEntity<?> requestPasswordReset(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            if (email == null || email.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email is required"));
            }

            // Check if user exists (client or coach)
            java.util.Optional<Client> clientOpt = clientService.findByEmail(email);
            java.util.Optional<Coach> coachOpt = coachService.findByEmail(email);

            if (clientOpt.isEmpty() && coachOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "User not found"));
            }

            // Generate 6-digit verification code
            String code = String.format("%06d", random.nextInt(1000000));
            LocalDateTime expiryTime = LocalDateTime.now().plusMinutes(15); // 15 minutes expiry

            // Store verification code
            verificationCodes.put(email, new VerificationData(code, expiryTime));

            // Get user's first name for personalized email
            String firstName = clientOpt.isPresent() ? clientOpt.get().getFirstName() : coachOpt.get().getFirstName();

            // Send verification code email
            emailService.sendVerificationCodeEmail(email, firstName, code);

            return ResponseEntity.ok(Map.of("message", "Verification code sent to your email"));
        } catch (Exception ex) {
            ex.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to send verification code: " + ex.getMessage()));
        }
    }

    @PostMapping("/verify-reset")
    public ResponseEntity<?> verifyResetCode(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String code = request.get("code");

            if (email == null || email.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email is required"));
            }
            if (code == null || code.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Verification code is required"));
            }

            // Check if verification code exists and is valid
            VerificationData verificationData = verificationCodes.get(email);
            if (verificationData == null) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "No verification code found. Please request a new one."));
            }

            // Check if code is expired
            if (verificationData.expiryTime.isBefore(LocalDateTime.now())) {
                verificationCodes.remove(email);
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Verification code has expired. Please request a new one."));
            }

            // Check attempts limit (max 3 attempts)
            if (verificationData.attempts >= 3) {
                verificationCodes.remove(email);
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Too many failed attempts. Please request a new code."));
            }

            // Verify code
            if (!verificationData.code.equals(code)) {
                verificationData.attempts++;
                return ResponseEntity.badRequest().body(Map.of("error",
                        "Invalid verification code. Attempts remaining: " + (3 - verificationData.attempts)));
            }

            // Code is valid, generate new password and update user
            java.util.Optional<Client> clientOpt = clientService.findByEmail(email);
            java.util.Optional<Coach> coachOpt = coachService.findByEmail(email);

            // Generate new password
            String newPassword = UUID.randomUUID().toString().replace("-", "").substring(0, 12);
            String encodedPassword = passwordEncoder.encode(newPassword);

            // Update password based on user type
            String firstName;
            if (clientOpt.isPresent()) {
                Client client = clientOpt.get();
                client.setPassword(encodedPassword);
                clientService.updateClient(client.getId(), client);
                firstName = client.getFirstName();
            } else {
                Coach coach = coachOpt.get();
                coach.setPassword(encodedPassword);
                coachService.updateCoach(coach.getId(), coach);
                firstName = coach.getFirstName();
            }

            // Send new password email
            emailService.sendPasswordResetEmail(email, firstName, newPassword);

            // Remove used verification code
            verificationCodes.remove(email);

            return ResponseEntity
                    .ok(Map.of("message", "Password reset successfully! Check your email for the new password."));
        } catch (Exception ex) {
            ex.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to reset password: " + ex.getMessage()));
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            if (email == null || email.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email is required"));
            }

            // Check if user exists (client or coach)
            java.util.Optional<Client> clientOpt = clientService.findByEmail(email);
            java.util.Optional<Coach> coachOpt = coachService.findByEmail(email);

            if (clientOpt.isEmpty() && coachOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "User not found"));
            }

            // Generate new password
            String newPassword = UUID.randomUUID().toString().replace("-", "").substring(0, 12);
            String encodedPassword = passwordEncoder.encode(newPassword);

            // Update password based on user type
            if (clientOpt.isPresent()) {
                Client client = clientOpt.get();
                client.setPassword(encodedPassword);
                clientService.updateClient(client.getId(), client);

                // Send email to client
                emailService.sendPasswordResetEmail(email, client.getFirstName(), newPassword);
            } else {
                Coach coach = coachOpt.get();
                coach.setPassword(encodedPassword);
                coachService.updateCoach(coach.getId(), coach);

                // Send email to coach
                emailService.sendPasswordResetEmail(email, coach.getFirstName(), newPassword);
            }

            return ResponseEntity.ok(Map.of("message", "Password reset email sent successfully"));
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", ex.getMessage()));
        }
    }

    @GetMapping("/ping")
    public String ping() {
        return "ok";
    }
}
