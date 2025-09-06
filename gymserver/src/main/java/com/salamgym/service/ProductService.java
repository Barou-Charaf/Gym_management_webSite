package com.salamgym.service;

import com.salamgym.entity.Product;
import com.salamgym.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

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
        if (images != null) {
            for (MultipartFile img : images) {
                if (img != null && !img.isEmpty()) {
                    String url = fileStorageService.saveProfilePicture(img); // same folder mapping
                    urls.add(url);
                }
            }
        }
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

    public Product updateProduct(Long id, Product updated, List<MultipartFile> newImages) throws IOException {
        Product p = productRepository.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));
        p.setName(updated.getName());
        p.setDescription(updated.getDescription());
        p.setCategory(updated.getCategory());
        p.setPrice(updated.getPrice());
        p.setQuantity(updated.getQuantity());
        p.setStatus(updated.getStatus());

        // Handle image updates - replace existing images with new ones
        if (newImages != null) {
            if (newImages.isEmpty()) {
                // Clear existing images
                p.setImageUrls(new ArrayList<>());
            } else {
                // Replace with new images
                List<String> newUrls = new ArrayList<>();
                for (MultipartFile img : newImages) {
                    if (img != null && !img.isEmpty()) {
                        String url = fileStorageService.saveProfilePicture(img);
                        newUrls.add(url);
                    }
                }
                // Replace existing images with new ones
                p.setImageUrls(newUrls);
            }
        }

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
