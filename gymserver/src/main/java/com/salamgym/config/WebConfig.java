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
            // Get the absolute path in a safe cross-platform way
            Path uploadPath = Paths.get(uploadDirProperty).toAbsolutePath().normalize();

            // Create the directory if it doesn't exist
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Add the mapping: /uploads/** → physical folder
            registry.addResourceHandler("/uploads/**")
                    .addResourceLocations("file:" + uploadPath.toString() + "/");

        } catch (Exception e) {
            throw new RuntimeException("Could not configure uploads folder", e);
        }
    }
}
