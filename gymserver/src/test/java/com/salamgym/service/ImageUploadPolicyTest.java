package com.salamgym.service;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import static org.junit.jupiter.api.Assertions.*;

class ImageUploadPolicyTest {
    private MockMultipartFile jpg(int size) {
        byte[] data = new byte[size];
        if (size >= 3) { data[0] = (byte) 0xff; data[1] = (byte) 0xd8; data[2] = (byte) 0xff; }
        return new MockMultipartFile("images", "photo.jpg", "image/jpeg", data);
    }

    @Test void acceptsFiveMegabytesAndRejectsOneByteMore() {
        assertEquals("jpg", ImageUploadPolicy.validate(jpg((int) ImageUploadPolicy.MAX_IMAGE_BYTES)));
        assertTrue(assertThrows(IllegalArgumentException.class,
                () -> ImageUploadPolicy.validate(jpg((int) ImageUploadPolicy.MAX_IMAGE_BYTES + 1))).getMessage().contains("5 MB"));
    }
    @Test void rejectsEmptyFilesAndDisguisedContent() {
        assertThrows(IllegalArgumentException.class, () -> ImageUploadPolicy.validate(jpg(0)));
        assertThrows(IllegalArgumentException.class, () -> ImageUploadPolicy.validate(
                new MockMultipartFile("images", "fake.jpg", "image/jpeg", "<script>bad</script>".getBytes())));
        assertThrows(IllegalArgumentException.class, () -> ImageUploadPolicy.validate(
                new MockMultipartFile("images", "picture.svg", "image/svg+xml", "<svg/>".getBytes())));
    }
    @Test void acceptsSupportedSignaturesAndHandlesMissingMetadata() {
        assertEquals("png", ImageUploadPolicy.validate(new MockMultipartFile("images", "photo.png", "image/png",
                new byte[] {(byte) 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a})));
        assertEquals("gif", ImageUploadPolicy.validate(new MockMultipartFile("images", "photo.gif", "image/gif", "GIF89a".getBytes())));
        assertEquals("webp", ImageUploadPolicy.validate(new MockMultipartFile("images", "photo.webp", "image/webp", "RIFF0000WEBP".getBytes())));
        assertThrows(IllegalArgumentException.class, () -> ImageUploadPolicy.validate(new MockMultipartFile("images", new byte[]{1})));
    }
}
