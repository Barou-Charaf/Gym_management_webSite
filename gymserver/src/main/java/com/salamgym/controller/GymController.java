package com.salamgym.controller;

import com.salamgym.entity.Gym;
import com.salamgym.repository.GymRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/gyms")
public class GymController {

    private final GymRepository gymRepository;

    public GymController(GymRepository gymRepository) {
        this.gymRepository = gymRepository;
    }

    @GetMapping
    public List<Gym> getAllGyms() {
        return gymRepository.findAll();
    }

    @GetMapping("/check")
    public ResponseEntity<?> checkGyms() {
        List<Gym> gyms = gymRepository.findAll();
        if (gyms.isEmpty()) {
            // Create a default gym if none exist
            Gym defaultGym = new Gym();
            defaultGym.setName("Default Gym");
            Gym saved = gymRepository.save(defaultGym);
            return ResponseEntity.ok(Map.of(
                    "message", "No gyms found. Created default gym.",
                    "gym", saved));
        }
        return ResponseEntity.ok(Map.of(
                "message", "Gyms found",
                "count", gyms.size(),
                "gyms", gyms));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Gym> getGymById(@PathVariable Long id) {
        return gymRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createGym(@RequestBody Gym gym) {
        try {
            Gym saved = gymRepository.save(gym);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateGym(@PathVariable Long id, @RequestBody Gym gym) {
        try {
            if (!gymRepository.existsById(id)) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Gym not found"));
            }
            gym.setId(id);
            Gym saved = gymRepository.save(gym);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteGym(@PathVariable Long id) {
        if (!gymRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        gymRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
