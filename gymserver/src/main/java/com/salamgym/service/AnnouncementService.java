package com.salamgym.service;

import com.salamgym.entity.Announcement;
import com.salamgym.repository.AnnouncementRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AnnouncementService {

    private final AnnouncementRepository repo;

    public AnnouncementService(AnnouncementRepository repo) {
        this.repo = repo;
    }

    public Announcement create(Announcement a) {
        return repo.save(a);
    }

    public List<Announcement> all() {
        return repo.findAll();
    }

    public List<Announcement> latest5() {
        return repo.findTop5ByOrderByCreatedAtDesc();
    }

    public Announcement update(Long id, Announcement updated) {
        return repo.findById(id).map(existing -> {
            existing.setTitle(updated.getTitle());
            existing.setContent(updated.getContent());
            existing.setUpdatedAt(java.time.LocalDateTime.now());
            return repo.save(existing);
        }).orElseThrow(() -> new RuntimeException("Announcement not found"));
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }
}
