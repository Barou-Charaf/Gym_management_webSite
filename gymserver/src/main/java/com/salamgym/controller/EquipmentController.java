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
import java.util.logging.Logger;

@RestController
@RequestMapping("/equipments")
public class EquipmentController {

    private static final Logger logger = Logger.getLogger(EquipmentController.class.getName());
    private final EquipmentService service;

    public EquipmentController(EquipmentService service) {
        this.service = service;
    }

    // Public list & filter - no authentication required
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

    // Admin only - Create equipment with multipart form data
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createMultipart(@ModelAttribute Equipment equipment,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @RequestParam(value = "equipmentCondition", required = false) String equipmentCondition) {
        try {
            logger.info("Creating equipment: " + equipment.getName() + ", category: " + equipment.getCategory());
            if (equipmentCondition != null) {
                equipment.setEquipmentCondition(equipmentCondition);
            }
            Equipment saved = service.create(equipment, image);
            logger.info("Equipment created successfully with ID: " + saved.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (Exception ex) {
            logger.severe("Error creating equipment: " + ex.getMessage());
            ex.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Error creating equipment: " + ex.getMessage());
        }
    }

    // Admin only - Update equipment with multipart form data
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> update(@PathVariable Long id, @ModelAttribute Equipment equipment,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @RequestParam(value = "equipmentCondition", required = false) String equipmentCondition) {
        try {
            logger.info("Updating equipment with ID: " + id);
            if (equipmentCondition != null) {
                equipment.setEquipmentCondition(equipmentCondition);
            }
            Equipment updated = service.update(id, equipment, image);
            logger.info("Equipment updated successfully");
            return ResponseEntity.ok(updated);
        } catch (Exception ex) {
            logger.severe("Error updating equipment: " + ex.getMessage());
            ex.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Error updating equipment: " + ex.getMessage());
        }
    }

    // Admin only - Delete equipment
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        try {
            service.delete(id);
            return ResponseEntity.noContent().build();
        } catch (Exception ex) {
            logger.severe("Error deleting equipment: " + ex.getMessage());
            ex.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
