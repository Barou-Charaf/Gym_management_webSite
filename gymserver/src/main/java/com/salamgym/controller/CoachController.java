package com.salamgym.controller;

import com.salamgym.dto.PasswordChangeRequest;
import com.salamgym.entity.Coach;
import com.salamgym.service.CoachService;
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

@RestController
@RequestMapping("/coaches")
public class CoachController {

    private final CoachService coachService;

    public CoachController(CoachService coachService) {
        this.coachService = coachService;
    }

    // Public search & filter endpoint
    @GetMapping("/search")
    public List<Coach> searchCoaches(@RequestParam(required = false) String name,
                                     @RequestParam(required = false) String specialty,
                                     @RequestParam(required = false) Boolean active) {
        return coachService.getAllCoaches().stream()
                .filter(c -> (name == null || (c.getFirstName() + " " + c.getLastName()).toLowerCase().contains(name.toLowerCase())))
                .filter(c -> (specialty == null || (c.getSpecialties() != null && c.getSpecialties().toLowerCase().contains(specialty.toLowerCase()))))
                .filter(c -> (active == null || c.isActive() == active))
                .collect(Collectors.toList());
    }

    // Public: get all coaches
    @GetMapping
    public List<Coach> getAllCoaches() {
        return coachService.getAllCoaches();
    }

    // Public: get coach by id
    @GetMapping("/{id}")
    public ResponseEntity<Coach> getCoachById(@PathVariable Long id) {
        return coachService.getCoachById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    // Admin only create (multipart, accepts form fields directly)
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createCoach(
            @ModelAttribute Coach coach,
            @RequestParam(value = "profileImage", required = false) MultipartFile profileImage,
            @RequestParam(value = "profilePicture", required = false) MultipartFile profilePicture) {
        try {
            MultipartFile fileToUse = profileImage != null ? profileImage : profilePicture;
            Coach saved = coachService.createCoach(coach, fileToUse);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (RuntimeException | IOException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    // JSON create (admin, no file)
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

    // PUT: allow admin OR the coach themself (ownership)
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

    // Admin-only delete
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
}
