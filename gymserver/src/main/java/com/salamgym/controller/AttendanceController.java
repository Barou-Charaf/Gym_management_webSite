package com.salamgym.controller;

import com.salamgym.entity.Attendance;
import com.salamgym.service.AttendanceService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/attendances")
public class AttendanceController {

    private final AttendanceService service;

    public AttendanceController(AttendanceService service) { this.service = service; }

    // Admin registers an attendance for a user
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Attendance> register(@RequestBody Attendance a) {
        return ResponseEntity.status(201).body(service.create(a));
    }

    // Admin can view all attendances
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Attendance>> all() {
        return ResponseEntity.ok(service.all());
    }

    // Get attendance history for a given user (admin or owner)
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Attendance>> forUser(@PathVariable Long userId) {
        // you can add security checks: admin or owner
        return ResponseEntity.ok(service.getByUser(userId));
    }
}
