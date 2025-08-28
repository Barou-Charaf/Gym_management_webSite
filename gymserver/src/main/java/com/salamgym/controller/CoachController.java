package com.salamgym.controller;

import com.salamgym.dto.PasswordChangeRequest;
import com.salamgym.entity.Coach;
import com.salamgym.entity.Booking;
import com.salamgym.entity.Client;
import com.salamgym.service.CoachService;
import com.salamgym.service.BookingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import com.salamgym.dto.CoachDTO;

@RestController
@RequestMapping("/coaches")
public class CoachController {

    private final CoachService coachService;
    private final BookingService bookingService;

    public CoachController(CoachService coachService, BookingService bookingService) {
        this.coachService = coachService;
        this.bookingService = bookingService;
    }

    @GetMapping("/search")
    public List<Coach> searchCoaches(@RequestParam(required = false) String name,
            @RequestParam(required = false) String specialty,
            @RequestParam(required = false) Boolean active) {
        return coachService.getAllCoaches().stream()
                .filter(c -> (name == null
                        || (c.getFirstName() + " " + c.getLastName()).toLowerCase().contains(name.toLowerCase())))
                .filter(c -> (specialty == null || (c.getSpecialties() != null
                        && c.getSpecialties().toLowerCase().contains(specialty.toLowerCase()))))
                .filter(c -> (active == null || c.isActive() == active))
                .collect(Collectors.toList());
    }

    @GetMapping
    public List<CoachDTO> getAllCoaches() {
        return coachService.getAllCoachesDTO();
    }

    @GetMapping("/{id}")
    public ResponseEntity<CoachDTO> getCoachById(@PathVariable Long id) {
        return coachService.getCoachByIdDTO(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @GetMapping("/me")
    public ResponseEntity<?> getMyProfile(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Not authenticated");
        }
        String email = authentication.getName();
        return coachService.findByEmail(email)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createCoach(
            @ModelAttribute Coach coach,
            @RequestParam(value = "profileImage", required = false) MultipartFile profileImage,
            @RequestParam(value = "profilePicture", required = false) MultipartFile profilePicture,
            @RequestParam(value = "gymId", required = true) Long gymId) {
        try {
            // Handle gym assignment from form data
            coach.setGym(new com.salamgym.entity.Gym());
            coach.getGym().setId(gymId);

            MultipartFile fileToUse = profileImage != null ? profileImage : profilePicture;
            Coach saved = coachService.createCoach(coach, fileToUse);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (RuntimeException | IOException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createCoachJson(@RequestBody Coach coach) {
        try {
            Coach saved = coachService.createCoach(coach, null);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (RuntimeException | IOException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCoach(@PathVariable Long id, @RequestBody Coach updatedCoach) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String currentUserEmail = auth != null ? auth.getName() : null;
            boolean isAdmin = auth != null && auth.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

            var existingOpt = coachService.getCoachById(id);
            if (existingOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Coach not found");
            }
            Coach existing = existingOpt.get();

            if (!isAdmin && (currentUserEmail == null || !existing.getEmail().equals(currentUserEmail))) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Not allowed to update this profile");
            }

            Coach saved = coachService.updateCoach(id, updatedCoach);
            return ResponseEntity.ok(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCoach(@PathVariable Long id) {
        coachService.deleteCoach(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/password")
    public ResponseEntity<?> changeCoachPassword(@PathVariable Long id,
            @RequestBody PasswordChangeRequest req) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String requesterEmail = auth != null ? auth.getName() : null;
            boolean isAdmin = auth != null && auth.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

            coachService.changePassword(id, requesterEmail, isAdmin, req.getCurrentPassword(), req.getNewPassword());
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
    public ResponseEntity<?> updateCoachMultipart(
            @PathVariable Long id,
            @ModelAttribute Coach updatedCoach,
            @RequestParam(value = "profileImage", required = false) MultipartFile profileImage,
            @RequestParam(value = "profilePicture", required = false) MultipartFile profilePicture,
            @RequestParam(value = "gymId", required = false) Long gymId) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String currentUserEmail = auth != null ? auth.getName() : null;
            boolean isAdmin = auth != null && auth.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

            var existingOpt = coachService.getCoachById(id);
            if (existingOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Coach not found");
            }
            Coach existing = existingOpt.get();

            if (!isAdmin && (currentUserEmail == null || !existing.getEmail().equals(currentUserEmail))) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Not allowed to update this profile");
            }

            // Handle gym update from form data
            if (gymId != null) {
                updatedCoach.setGym(new com.salamgym.entity.Gym());
                updatedCoach.getGym().setId(gymId);
            }

            MultipartFile fileToUse = profileImage != null && !profileImage.isEmpty() ? profileImage : profilePicture;
            Coach saved = coachService.updateCoachWithImage(id, updatedCoach, fileToUse);
            return ResponseEntity.ok(saved);

        } catch (RuntimeException | IOException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    // Public endpoint - Get available coaches
    @GetMapping("/public")
    public ResponseEntity<List<CoachDTO>> getAvailableCoaches() {
        List<Coach> availableCoaches = coachService.getAvailableCoaches();
        List<CoachDTO> coachDTOs = availableCoaches.stream()
                .map(CoachDTO::fromCoach)
                .collect(Collectors.toList());
        return ResponseEntity.ok(coachDTOs);
    }

    // Public endpoint - Search available coaches with filters
    @GetMapping("/public/search")
    public ResponseEntity<List<CoachDTO>> searchAvailableCoaches(
            @RequestParam(required = false) Long gymId,
            @RequestParam(required = false) Double rating,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String specialty) {
        List<Coach> coaches = coachService.searchCoachesWithFilters(gymId, rating, name, specialty);
        List<CoachDTO> coachDTOs = coaches.stream()
                .map(CoachDTO::fromCoach)
                .collect(Collectors.toList());
        return ResponseEntity.ok(coachDTOs);
    }

    @GetMapping("/my/clients")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<?> myClients() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Long coachId = coachService.findByEmail(auth.getName()).orElseThrow().getId();
        // Clients who have any future accepted session with this coach
        List<Booking> upcoming = bookingService.getUpcomingSessionsForCoach(coachId);
        List<Map<String, Object>> clients = upcoming.stream()
                .collect(Collectors.toMap(
                        b -> b.getClient().getId(),
                        b -> {
                            java.util.Map<String, Object> m = new java.util.LinkedHashMap<>();
                            m.put("id", b.getClient().getId());
                            m.put("firstName", b.getClient().getFirstName());
                            m.put("lastName", b.getClient().getLastName());
                            m.put("email", b.getClient().getEmail());
                            m.put("phoneNumber", b.getClient().getPhoneNumber());
                            m.put("profilePictureUrl", b.getClient().getProfilePictureUrl());
                            boolean membershipActive = (b.getClient().getMembership() != null
                                    && b.getClient().getMembership().getEndDate() != null
                                    && !java.time.LocalDate.now()
                                            .isAfter(b.getClient().getMembership().getEndDate()));
                            m.put("membershipActive", membershipActive);
                            return m;
                        },
                        (a, b) -> a))
                .values()
                .stream()
                .collect(Collectors.toList());
        return ResponseEntity.ok(clients);
    }

    @DeleteMapping("/my/clients/{clientId}")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<?> removeClient(@PathVariable Long clientId) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            Long coachId = coachService.findByEmail(auth.getName()).orElseThrow().getId();
            int affected = bookingService.removeClientFromCoach(coachId, clientId);
            return ResponseEntity.ok(Map.of("removedSessions", affected));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/my/clients/active-count")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<?> activeClientCount() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Long coachId = coachService.findByEmail(auth.getName()).orElseThrow().getId();
        long count = bookingService.getActiveClientCount(coachId);
        return ResponseEntity.ok(Map.of("activeClients", count));
    }

    @GetMapping("/my/upcoming-sessions")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<?> upcomingSessions() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Long coachId = coachService.findByEmail(auth.getName()).orElseThrow().getId();
        List<Booking> sessions = bookingService.getUpcomingSessionsForCoach(coachId);
        return ResponseEntity.ok(sessions);
    }

    @GetMapping("/my/engagement-overview")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<?> engagementOverview(@RequestParam(defaultValue = "10") int months) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Long coachId = coachService.findByEmail(auth.getName()).orElseThrow().getId();
        var data = bookingService.engagementLastMonths(coachId, months);
        // return as [{year, month, count}] objects
        List<Map<String, Object>> out = data.stream().map(arr -> {
            java.util.Map<String, Object> m = new java.util.LinkedHashMap<>();
            m.put("year", arr[0]);
            m.put("month", arr[1]);
            m.put("count", arr[2]);
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(out);
    }

    @GetMapping("/my/completed-sessions-overview")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<?> completedSessionsOverview(@RequestParam(defaultValue = "10") int months) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Long coachId = coachService.findByEmail(auth.getName()).orElseThrow().getId();
        var data = bookingService.completedSessionsLastMonths(coachId, months);
        // return as [{year, month, count}] objects
        List<Map<String, Object>> out = data.stream().map(arr -> {
            java.util.Map<String, Object> m = new java.util.LinkedHashMap<>();
            m.put("year", arr[0]);
            m.put("month", arr[1]);
            m.put("count", arr[2]);
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(out);
    }

    // Public endpoint - Get top rated coaches
    @GetMapping("/public/top-rated")
    public ResponseEntity<List<CoachDTO>> getTopRatedCoaches(@RequestParam(defaultValue = "4") int limit) {
        List<Coach> topRatedCoaches = coachService.getTopRatedCoaches(limit);
        List<CoachDTO> coachDTOs = topRatedCoaches.stream()
                .map(CoachDTO::fromCoach)
                .collect(Collectors.toList());
        return ResponseEntity.ok(coachDTOs);
    }

}
