package com.salamgym.controller;

import com.salamgym.entity.Client;
import com.salamgym.entity.Coach;
import com.salamgym.entity.Admin;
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

@RestController
@RequestMapping("/admins")
public class AdminController {

    private final AdminService adminService;
    private final ClientService clientService;
    private final CoachService coachService;

    public AdminController(AdminService adminService, ClientService clientService, CoachService coachService) {
        this.adminService = adminService;
        this.clientService = clientService;
        this.coachService = coachService;
    }

    // ================= ADMIN MANAGEMENT =================
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Admin> getAllAdmins() {
        return adminService.getAllAdmins();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Admin> getAdminById(@PathVariable Long id) {
        return adminService.getAdminById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    // ================= CLIENT MANAGEMENT =================
    // Multipart form (file optional) — accepts form fields directly
    @PostMapping(value = "/clients", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createClientMultipart(
            @ModelAttribute Client client,
            @RequestParam(value = "profileImage", required = false) MultipartFile profileImage,
            @RequestParam(value = "profilePicture", required = false) MultipartFile profilePicture
    ) {
        try {
            MultipartFile fileToUse = profileImage != null ? profileImage : profilePicture;
            Client saved = clientService.createClient(client, fileToUse);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (RuntimeException | IOException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    // JSON (no file)
    @PostMapping(value = "/clients", consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createClientJson(@RequestBody Client client) {
        try {
            Client saved = clientService.createClient(client, null);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (RuntimeException | IOException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @DeleteMapping("/clients/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteClient(@PathVariable Long id) {
        clientService.deleteClient(id);
        return ResponseEntity.noContent().build();
    }

    // ================= COACH MANAGEMENT =================
    // Multipart (file optional) — accepts form fields directly
    @PostMapping(value = "/coaches", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createCoachMultipart(
            @ModelAttribute Coach coach,
            @RequestParam(value = "profileImage", required = false) MultipartFile profileImage,
            @RequestParam(value = "profilePicture", required = false) MultipartFile profilePicture
    ) {
        try {
            MultipartFile fileToUse = profileImage != null ? profileImage : profilePicture;
            Coach saved = coachService.createCoach(coach, fileToUse);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (RuntimeException | IOException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    // JSON (no file)
    @PostMapping(value = "/coaches", consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createCoachJson(@RequestBody Coach coach) {
        try {
            Coach saved = coachService.createCoach(coach, null);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (RuntimeException | IOException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @DeleteMapping("/coaches/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCoach(@PathVariable Long id) {
        coachService.deleteCoach(id);
        return ResponseEntity.noContent().build();
    }

    // ================= SEARCH FOR ADMIN =================
    @GetMapping("/clients/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Client>> searchClients(@RequestParam String name) {
        List<Client> result = clientService.searchClientsByName(name);
        return ResponseEntity.ok(result);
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
        List<Client> clients = clientService.searchClientsByName(name);
        List<Coach> coaches = coachService.searchCoachesByName(name);
        return ResponseEntity.ok(Map.of("clients", clients, "coaches", coaches));
    }
}
