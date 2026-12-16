package com.salamgym.service;

import com.salamgym.entity.Product;
import com.salamgym.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ProductServiceTest {
    private final ProductRepository repository = mock(ProductRepository.class);
    private final FileStorageService files = mock(FileStorageService.class);
    private final ProductService service = new ProductService(repository, files);
    private final Product existing = new Product();

    ProductServiceTest() {
        existing.setImageUrls(new ArrayList<>(List.of("/old-a.webp", "/old-b.webp")));
        when(repository.findById(2L)).thenReturn(Optional.of(existing));
        when(repository.save(any(Product.class))).thenAnswer(call -> call.getArgument(0));
    }

    @Test void appendsNewImageAndRetainsExistingOnes() throws Exception {
        MultipartFile image = new MockMultipartFile("images", "new.webp", "image/webp", new byte[]{1});
        when(files.saveProfilePicture(image)).thenReturn("/new.webp");
        Product saved = service.updateProduct(2L, new Product(), List.of(image), List.of("/old-a.webp", "/old-b.webp"));
        assertEquals(List.of("/old-a.webp", "/old-b.webp", "/new.webp"), saved.getImageUrls());
    }
    @Test void detailsOnlyEditKeepsAllImages() throws Exception {
        assertEquals(List.of("/old-a.webp", "/old-b.webp"), service.updateProduct(2L, new Product(), null, null).getImageUrls());
    }
    @Test void removesOnlyExplicitlyRemovedImages() throws Exception {
        assertEquals(List.of("/old-b.webp"), service.updateProduct(2L, new Product(), null, List.of("/old-b.webp")).getImageUrls());
    }
    @Test void permitsExplicitRemovalOfAllImages() throws Exception {
        assertTrue(service.updateProduct(2L, new Product(), null, List.of()).getImageUrls().isEmpty());
    }
    @Test void cannotAttachAnotherProductsImages() {
        assertThrows(IllegalArgumentException.class, () -> service.updateProduct(2L, new Product(), null, List.of("/someone-else.webp")));
        verify(repository, never()).save(any());
    }
    @Test void rejectsTooManyPhotosBeforeUploading() {
        MultipartFile image = new MockMultipartFile("images", new byte[]{1});
        assertThrows(IllegalArgumentException.class, () -> service.updateProduct(2L, new Product(), List.of(image, image, image), null));
        verifyNoInteractions(files);
    }

    @Test void rejectsTooManyPhotosOnCreateBeforeWritingFiles() {
        MultipartFile image = new MockMultipartFile("images", new byte[]{1});
        assertThrows(IllegalArgumentException.class, () -> service.createProduct(new Product(), List.of(image, image, image, image, image)));
        verifyNoInteractions(files);
        verify(repository, never()).save(any());
    }
    @Test void validatesEveryNewPhotoBeforeStoringAny() {
        MultipartFile good = new MockMultipartFile("images", "good.jpg", "image/jpeg", new byte[]{1});
        MultipartFile bad = new MockMultipartFile("images", "bad.jpg", "image/jpeg", new byte[]{2});
        doThrow(new IllegalArgumentException("Image exceeds 5 MB")).when(files).validateImage(bad);
        assertThrows(IllegalArgumentException.class, () -> service.createProduct(new Product(), List.of(good, bad)));
        assertThrows(IllegalArgumentException.class, () -> service.updateProduct(2L, new Product(), List.of(good, bad), null));
        verify(files, never()).saveProfilePicture(any());
        verify(repository, never()).save(any());
        assertEquals(List.of("/old-a.webp", "/old-b.webp"), existing.getImageUrls());
    }
}
