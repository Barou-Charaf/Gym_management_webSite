package com.salamgym.service;

import com.salamgym.entity.Attendance;
import com.salamgym.repository.AttendanceRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AttendanceService {

    private final AttendanceRepository repo;

    public AttendanceService(AttendanceRepository repo) { this.repo = repo; }

    public Attendance create(Attendance a) { return repo.save(a); }
    public List<Attendance> getByUser(Long userId) { return repo.findByUserIdOrderByCheckedAtDesc(userId); }
    public List<Attendance> all() { return repo.findAll(); }
}
