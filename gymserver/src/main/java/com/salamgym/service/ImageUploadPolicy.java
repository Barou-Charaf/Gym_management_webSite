package com.salamgym.service;

import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.Arrays;
import java.util.Map;

public final class ImageUploadPolicy {
    public static final long MAX_IMAGE_BYTES = 5L * 1024 * 1024;
    private static final Map<String, String> EXTENSIONS = Map.of(
            "image/jpeg", "jpg", "image/png", "png", "image/webp", "webp", "image/gif", "gif");

    private ImageUploadPolicy() {}

    public static String validate(MultipartFile file) {
        if (file == null || file.isEmpty()) throw new IllegalArgumentException("The image is empty. Choose another image.");
        if (file.getSize() > MAX_IMAGE_BYTES) throw new IllegalArgumentException("The image exceeds 5 MB. Resize or compress it, then select it again.");
        String extension = EXTENSIONS.get(file.getContentType() == null ? "" : file.getContentType());
        if (extension == null) throw new IllegalArgumentException("Unsupported image format. Choose a JPG, PNG, WebP or GIF image.");
        try (var input = file.getInputStream()) {
            byte[] header = input.readNBytes(12);
            boolean valid = switch (extension) {
                case "jpg" -> startsWith(header, new byte[] {(byte) 0xff, (byte) 0xd8, (byte) 0xff});
                case "png" -> startsWith(header, new byte[] {(byte) 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a});
                case "gif" -> startsWith(header, "GIF87a".getBytes(java.nio.charset.StandardCharsets.US_ASCII))
                        || startsWith(header, "GIF89a".getBytes(java.nio.charset.StandardCharsets.US_ASCII));
                case "webp" -> header.length >= 12 && startsWith(header, new byte[] {0x52, 0x49, 0x46, 0x46})
                        && Arrays.equals(Arrays.copyOfRange(header, 8, 12), new byte[] {0x57, 0x45, 0x42, 0x50});
                default -> false;
            };
            if (!valid) throw new IllegalArgumentException("The file does not match its image format. Export it as JPG, PNG, WebP or GIF and select it again.");
            return extension;
        } catch (IOException exception) {
            throw new UncheckedIOException("The image could not be read. Choose it again and retry.", exception);
        }
    }

    private static boolean startsWith(byte[] bytes, byte[] signature) {
        return bytes.length >= signature.length && Arrays.equals(Arrays.copyOf(bytes, signature.length), signature);
    }
}
