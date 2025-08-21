package com.salamgym.service;

import com.salamgym.entity.Equipment;
import com.salamgym.repository.EquipmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
public class EquipmentService {

    private final EquipmentRepository repo;
    private final FileStorageService fileStorageService;

    public EquipmentService(EquipmentRepository repo, FileStorageService fileStorageService) {
        this.repo = repo;
        this.fileStorageService = fileStorageService;
    }

    public Equipment create(Equipment e, MultipartFile image) throws IOException {
        if (e == null) {
            throw new IllegalArgumentException("Equipment cannot be null");
        }
        if (e.getName() == null || e.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Equipment name is required");
        }

        if (image != null && !image.isEmpty()) {
            String url = fileStorageService.saveProfilePicture(image);
            e.setImageUrl(url);
        }
        return repo.save(e);
    }

    public Equipment update(Long id, Equipment updated, MultipartFile image) throws IOException {
        if (updated == null) {
            throw new IllegalArgumentException("Updated equipment cannot be null");
        }
        if (updated.getName() == null || updated.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Equipment name is required");
        }

        return repo.findById(id).map(existing -> {
            existing.setName(updated.getName());
            existing.setCategory(updated.getCategory());
            existing.setDescription(updated.getDescription());
            existing.setStatus(updated.getStatus());
            existing.setEquipmentCondition(updated.getEquipmentCondition());
            if (image != null && !image.isEmpty()) {
                existing.setImageUrl(fileStorageService.saveProfilePicture(image));
            }
            return repo.save(existing);
        }).orElseThrow(() -> new RuntimeException("Equipment not found with id: " + id));
    }

    public List<Equipment> all() {
        return repo.findAll();
    }

    public Equipment get(Long id) {
        return repo.findById(id).orElse(null);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }

    public List<Equipment> filterByCategory(String cat) {
        return repo.findByCategoryIgnoreCase(cat);
    }

    public List<Equipment> filterByCondition(String condition) {
        return repo.findByEquipmentConditionIgnoreCase(condition);
    }

    public List<Equipment> filter(String name, String category, String status, String condition) {
        List<Equipment> list = repo.findAll();
        if (name != null && !name.isBlank()) {
            list = repo.findByNameContainingIgnoreCase(name);
        }
        if (category != null && !category.isBlank()) {
            list = list.stream().filter(e -> e.getCategory() != null && e.getCategory().equalsIgnoreCase(category))
                    .toList();
        }
        if (status != null && !status.isBlank()) {
            list = list.stream().filter(e -> e.getStatus() != null && e.getStatus().equalsIgnoreCase(status)).toList();
        }
        if (condition != null && !condition.isBlank()) {
            list = list.stream().filter(
                    e -> e.getEquipmentCondition() != null && e.getEquipmentCondition().equalsIgnoreCase(condition))
                    .toList();
        }
        return list;
    }
}
