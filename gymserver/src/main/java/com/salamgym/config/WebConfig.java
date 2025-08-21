package com.salamgym.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${file.upload-dir}")
    private String uploadDirProperty;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        try {
            // Get the parent directory of profile-pictures (the uploads directory)
            Path uploadPath = Paths.get(uploadDirProperty).toAbsolutePath().normalize();
            Path parentPath = uploadPath.getParent(); // This will be the uploads directory

            if (!Files.exists(parentPath)) {
                Files.createDirectories(parentPath);
            }

            // Map /uploads/** to the uploads directory (parent of profile-pictures)
            registry.addResourceHandler("/uploads/**")
                    .addResourceLocations("file:" + parentPath.toString() + "/");
        } catch (Exception e) {
            throw new RuntimeException("Could not configure uploads folder", e);
        }
    }
}
