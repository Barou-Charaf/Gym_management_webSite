package com.salamgym.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.context.ApplicationContext;
import com.salamgym.security.JwtUtil;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.logging.Logger;

@Service
public class JwtSecretRotationService {

    private static final Logger logger = Logger.getLogger(JwtSecretRotationService.class.getName());

    @Value("${jwt.secret}")
    private String currentSecret;

    private final ApplicationContext applicationContext;
    private final SecureRandom secureRandom = new SecureRandom();

    public JwtSecretRotationService(ApplicationContext applicationContext) {
        this.applicationContext = applicationContext;
    }

    /**
     * Rotate JWT secret key every week (Sunday at 2:00 AM)
     * This ensures enhanced security by regularly changing the signing key
     */
    @Scheduled(cron = "0 0 2 * * SUN") // Every Sunday at 2:00 AM
    public void rotateJwtSecret() {
        try {
            logger.info("Starting JWT secret rotation...");

            // Generate new secret (64 bytes = 512 bits for strong security)
            byte[] newSecretBytes = new byte[64];
            secureRandom.nextBytes(newSecretBytes);
            String newSecret = Base64.getEncoder().encodeToString(newSecretBytes);

            // Update the JwtUtil bean with new secret
            JwtUtil jwtUtil = applicationContext.getBean(JwtUtil.class);
            jwtUtil.updateSecret(newSecret);

            // Update current secret reference
            this.currentSecret = newSecret;

            logger.info("JWT secret rotated successfully. New secret generated.");

        } catch (Exception e) {
            logger.severe("Failed to rotate JWT secret: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Manual secret rotation (for admin use)
     */
    public void manualRotateSecret() {
        rotateJwtSecret();
    }

    /**
     * Get current secret (for monitoring purposes)
     */
    public String getCurrentSecretHash() {
        try {
            // Return hash of current secret for security
            return java.security.MessageDigest.getInstance("SHA-256")
                    .digest(currentSecret.getBytes())
                    .toString();
        } catch (java.security.NoSuchAlgorithmException e) {
            logger.severe("SHA-256 algorithm not available: " + e.getMessage());
            return "ERROR: Unable to generate hash";
        }
    }
}
