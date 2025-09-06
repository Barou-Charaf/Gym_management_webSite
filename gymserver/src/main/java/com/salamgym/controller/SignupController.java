package com.salamgym.controller;

import com.salamgym.dto.SignupRequestDto;
import com.salamgym.dto.SignupRequestProcessDto;
import com.salamgym.entity.SignupRequest;
import com.salamgym.service.SignupRequestService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/signup")
@CrossOrigin(origins = "http://localhost:5173")
public class SignupController {

    @Autowired
    private SignupRequestService signupRequestService;

    @PostMapping("/request")
    public ResponseEntity<?> createSignupRequest(@Valid @RequestBody SignupRequestDto dto) {
        try {
            SignupRequest signupRequest = signupRequestService.createSignupRequest(dto);
            return ResponseEntity.ok(Map.of(
                    "message", "Signup request submitted successfully! Please wait for admin approval.",
                    "requestId", signupRequest.getId()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to submit signup request: " + e.getMessage()));
        }
    }

    @GetMapping("/requests")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAllSignupRequests() {
        try {
            List<SignupRequest> requests = signupRequestService.getAllRequests();
            return ResponseEntity.ok(requests);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to fetch signup requests: " + e.getMessage()));
        }
    }

    @GetMapping("/requests/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getPendingSignupRequests() {
        try {
            List<SignupRequest> requests = signupRequestService.getAllPendingRequests();
            return ResponseEntity.ok(requests);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to fetch pending signup requests: " + e.getMessage()));
        }
    }

    @GetMapping("/requests/count")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getPendingRequestsCount() {
        try {
            long count = signupRequestService.getPendingRequestsCount();
            return ResponseEntity.ok(Map.of("count", count));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to fetch pending requests count: " + e.getMessage()));
        }
    }

    @PostMapping("/requests/process")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> processSignupRequest(@Valid @RequestBody SignupRequestProcessDto dto,
            Authentication authentication) {
        try {
            String adminEmail = authentication.getName();
            SignupRequest processedRequest = signupRequestService.processSignupRequest(dto, adminEmail);

            String action = dto.isApprove() ? "approved" : "rejected";
            return ResponseEntity.ok(Map.of(
                    "message", "Signup request " + action + " successfully",
                    "request", processedRequest));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to process signup request: " + e.getMessage()));
        }
    }

    @GetMapping("/requests/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getSignupRequestById(@PathVariable Long id) {
        try {
            return signupRequestService.getRequestById(id)
                    .map(request -> ResponseEntity.ok(request))
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to fetch signup request: " + e.getMessage()));
        }
    }

    @DeleteMapping("/requests/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteSignupRequest(@PathVariable Long id) {
        try {
            signupRequestService.deleteSignupRequest(id);
            return ResponseEntity.ok(Map.of("message", "Signup request deleted successfully"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to delete signup request: " + e.getMessage()));
        }
    }
}
