package com.salamgym.controller;

import com.salamgym.entity.Announcement;
import com.salamgym.service.AnnouncementService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/announcements")
public class AnnouncementController {

    private final AnnouncementService service;

    public AnnouncementController(AnnouncementService service) {
        this.service = service;
    }

    // public: list
    @GetMapping
    public ResponseEntity<List<Announcement>> list() {
        return ResponseEntity.ok(service.all());
    }

    // public: latest 5
    @GetMapping("/latest")
    public ResponseEntity<List<Announcement>> latest() {
        return ResponseEntity.ok(service.latest5());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Announcement> getOne(@PathVariable Long id) {
        return service.all().stream().filter(a -> a.getId().equals(id)).findFirst()
                .map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    // admin create/update/delete
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Announcement> create(@RequestBody Announcement a) {
        return ResponseEntity.status(201).body(service.create(a));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Announcement a) {
        try {
            return ResponseEntity.ok(service.update(id, a));
        } catch (RuntimeException ex) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
