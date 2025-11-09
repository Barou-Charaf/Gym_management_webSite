package com.salamgym.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

@Service
public class ChatCryptoService {

    private static final String AES_GCM = "AES/GCM/NoPadding";
    private static final int GCM_TAG_LENGTH_BITS = 128; // 16 bytes
    private static final int IV_LENGTH_BYTES = 12; // recommended for GCM

    private final boolean encryptionEnabled;
    private final SecretKey secretKey; // never null when encryptionEnabled
    private final SecureRandom secureRandom = new SecureRandom();

    public ChatCryptoService(
            @Value("${chat.encryption.enabled:true}") boolean encryptionEnabled,
            @Value("${chat.encryption.key:}") String base64Key,
            @Value("${jwt.secret}") String jwtSecret) {
        this.encryptionEnabled = encryptionEnabled;

        SecretKey resolvedKey = null;
        if (encryptionEnabled) {
            if (base64Key != null && !base64Key.isBlank()) {
                byte[] keyBytes = Base64.getDecoder().decode(base64Key);
                if (keyBytes.length != 32) {
                    throw new IllegalStateException("CHAT_ENCRYPTION_KEY must be 32 bytes (Base64 of 256-bit key)");
                }
                resolvedKey = new SecretKeySpec(keyBytes, "AES");
            } else if (jwtSecret != null && !jwtSecret.isBlank()) {
                // Derive a stable 256-bit key from jwt.secret using SHA-256
                try {
                    MessageDigest sha256 = MessageDigest.getInstance("SHA-256");
                    byte[] digest = sha256.digest(jwtSecret.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                    // digest is 32 bytes
                    resolvedKey = new SecretKeySpec(digest, "AES");
                } catch (Exception e) {
                    throw new IllegalStateException("Failed to derive chat key from JWT secret", e);
                }
            }
        }
        this.secretKey = resolvedKey; // may be null if encryption disabled
    }

    public String encryptIfEnabled(String plaintext) {
        if (!encryptionEnabled || secretKey == null || plaintext == null) {
            return plaintext; // store plaintext if disabled or key missing
        }
        try {
            byte[] iv = new byte[IV_LENGTH_BYTES];
            secureRandom.nextBytes(iv);

            Cipher cipher = Cipher.getInstance(AES_GCM);
            GCMParameterSpec spec = new GCMParameterSpec(GCM_TAG_LENGTH_BITS, iv);
            cipher.init(Cipher.ENCRYPT_MODE, secretKey, spec);
            byte[] ciphertext = cipher.doFinal(plaintext.getBytes(java.nio.charset.StandardCharsets.UTF_8));

            byte[] combined = new byte[iv.length + ciphertext.length];
            System.arraycopy(iv, 0, combined, 0, iv.length);
            System.arraycopy(ciphertext, 0, combined, iv.length, ciphertext.length);
            return "ENC:" + Base64.getEncoder().encodeToString(combined);
        } catch (Exception e) {
            throw new RuntimeException("Failed to encrypt chat message", e);
        }
    }

    public String decryptIfEncrypted(String stored) {
        if (stored == null)
            return null;
        if (!stored.startsWith("ENC:")) {
            return stored; // plaintext (legacy)
        }
        if (!encryptionEnabled || secretKey == null) {
            return "[encrypted]"; // cannot decrypt without key
        }
        try {
            String b64 = stored.substring(4);
            byte[] combined = Base64.getDecoder().decode(b64);
            if (combined.length < IV_LENGTH_BYTES + 16) {
                return "[corrupted]";
            }
            byte[] iv = new byte[IV_LENGTH_BYTES];
            byte[] ciphertext = new byte[combined.length - IV_LENGTH_BYTES];
            System.arraycopy(combined, 0, iv, 0, IV_LENGTH_BYTES);
            System.arraycopy(combined, IV_LENGTH_BYTES, ciphertext, 0, ciphertext.length);

            Cipher cipher = Cipher.getInstance(AES_GCM);
            GCMParameterSpec spec = new GCMParameterSpec(GCM_TAG_LENGTH_BITS, iv);
            cipher.init(Cipher.DECRYPT_MODE, secretKey, spec);
            byte[] plaintext = cipher.doFinal(ciphertext);
            return new String(plaintext, java.nio.charset.StandardCharsets.UTF_8);
        } catch (Exception e) {
            return "[decryption-error]";
        }
    }

    // Helper to generate a random 256-bit key (one-time use, not called in runtime)
    public static String generateRandomKeyBase64() {
        try {
            KeyGenerator kg = KeyGenerator.getInstance("AES");
            kg.init(256);
            SecretKey key = kg.generateKey();
            return Base64.getEncoder().encodeToString(key.getEncoded());
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}
