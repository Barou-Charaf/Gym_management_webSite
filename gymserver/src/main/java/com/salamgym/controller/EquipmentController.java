package com.salamgym.controller;

import com.salamgym.entity.Equipment;
import com.salamgym.service.EquipmentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/equipments")
public class EquipmentController {

    private final EquipmentService service;

    public EquipmentController(EquipmentService service) {
        this.service = service;
    }

    // public list & filter
    @GetMapping
    public ResponseEntity<List<Equipment>> list(@RequestParam(required = false) String name,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String condition) {
        if (name != null || category != null || status != null || condition != null) {
            return ResponseEntity.ok(service.filter(name, category, status, condition));
        }
        return ResponseEntity.ok(service.all());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Equipment> getOne(@PathVariable Long id) {
        Equipment e = service.get(id);
        return e == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(e);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createMultipart(@ModelAttribute Equipment equipment,
            @RequestParam(value = "image", required = false) MultipartFile image) {
        try {
            Equipment saved = service.create(equipment, image);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (IOException ex) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
        }
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> update(@PathVariable Long id, @ModelAttribute Equipment equipment,
            @RequestParam(value = "image", required = false) MultipartFile image) {
        try {
            Equipment updated = service.update(id, equipment, image);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException | IOException ex) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
