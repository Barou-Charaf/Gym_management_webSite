package com.salamgym.service;

import com.salamgym.entity.Product;
import com.salamgym.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.NoSuchElementException;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final FileStorageService fileStorageService;

    public ProductService(ProductRepository productRepository, FileStorageService fileStorageService) {
        this.productRepository = productRepository;
        this.fileStorageService = fileStorageService;
    }

    public Product createProduct(Product product, List<MultipartFile> images) throws IOException {
        List<String> urls = new ArrayList<>();
        List<MultipartFile> uploads = images == null ? List.of() : images.stream()
                .filter(image -> image != null).toList();
        if (uploads.size() > 4) throw new IllegalArgumentException("A product can have up to 4 images. Remove a photo before adding another.");
        // Validate the complete selection before writing any files.
        uploads.forEach(fileStorageService::validateImage);
        for (MultipartFile image : uploads) urls.add(fileStorageService.saveProfilePicture(image));
        product.setImageUrls(urls);
        product.setCreatedAt(java.time.LocalDateTime.now());
        return productRepository.save(product);
    }

    public Optional<Product> getById(Long id) {
        return productRepository.findById(id);
    }

    public List<Product> listAll() {
        return productRepository.findAll();
    }

    @Transactional
    public Product updateProduct(Long id, Product updated, List<MultipartFile> newImages, List<String> retainedImageUrls) throws IOException {
        Product p = productRepository.findById(id).orElseThrow(() -> new NoSuchElementException("This product no longer exists. Refresh the catalog and try again."));
        if (updated == null) throw new IllegalArgumentException("Product details are required");
        List<String> urls = new ArrayList<>(retainedImageUrls == null ? p.getImageUrls() : retainedImageUrls);
        if (!p.getImageUrls().containsAll(urls)) {
            throw new IllegalArgumentException("Retained images must belong to this product");
        }
        List<MultipartFile> uploads = newImages == null ? List.of() : newImages.stream()
                .filter(image -> image != null).toList();
        if (urls.size() + uploads.size() > 4) throw new IllegalArgumentException("A product can have up to 4 images");
        uploads.forEach(fileStorageService::validateImage);
        for (MultipartFile image : uploads) urls.add(fileStorageService.saveProfilePicture(image));
        p.setImageUrls(urls);
        p.setName(updated.getName());
        p.setDescription(updated.getDescription());
        p.setCategory(updated.getCategory());
        p.setPrice(updated.getPrice());
        p.setQuantity(updated.getQuantity());
        p.setStatus(updated.getStatus());

        p.setUpdatedAt(java.time.LocalDateTime.now());
        return productRepository.save(p);
    }

    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    public List<Product> search(String q) {
        if (q == null || q.trim().isEmpty())
            return productRepository.findAll();
        return productRepository.searchByNameOrDescription(q);
    }

    public List<Product> filterByCategory(String category) {
        if (category == null)
            return productRepository.findAll();
        return productRepository.findByCategoryIgnoreCase(category);
    }

    public List<Product> filterByPriceLessThan(Double price) {
        if (price == null)
            return productRepository.findAll();
        return productRepository.findByPriceLessThan(price);
    }
}
