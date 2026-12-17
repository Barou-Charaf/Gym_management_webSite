package com.salamgym.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.*;
import java.util.UUID;
import java.util.logging.Logger;

@Service
public class FileStorageService {

    private static final Logger logger = Logger.getLogger(FileStorageService.class.getName());

    @Value("${file.upload-dir}")
    private String uploadDirProperty;

    private Path root;

    @PostConstruct
    public void init() {
        try {
            root = Paths.get(uploadDirProperty).toAbsolutePath().normalize();
            Files.createDirectories(root);
            logger.info("FileStorageService: upload root = " + root.toString());
        } catch (IOException e) {
            throw new RuntimeException("Could not create upload folder: " + uploadDirProperty, e);
        }
    }

    public String saveProfilePicture(MultipartFile file) {
        if (file == null || file.isEmpty()) return null;
        String extension = ImageUploadPolicy.validate(file);
        try (var input = file.getInputStream()) {
            String filename = UUID.randomUUID().toString() + "." + extension;
            Path destination = root.resolve(filename).normalize();
            Files.copy(input, destination, StandardCopyOption.REPLACE_EXISTING);
            return "/uploads/profile-pictures/" + filename;
        } catch (IOException e) {
            throw new UncheckedIOException("The server could not save the image. Please try again.", e);
        }
    }

    public void validateImage(MultipartFile file) {
        ImageUploadPolicy.validate(file);
    }

    public Path getRootPath() {
        return root;
    }
}
