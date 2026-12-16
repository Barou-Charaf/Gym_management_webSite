package com.salamgym.controller;

import com.salamgym.entity.Product;
import com.salamgym.service.ProductService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Map;

@RestController
@RequestMapping("/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    // Public list
    @GetMapping
    public ResponseEntity<List<Product>> listAll() {
        return ResponseEntity.ok(productService.listAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getOne(@PathVariable Long id) {
        return productService.getById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    // search & filter
    @GetMapping("/search")
    public ResponseEntity<List<Product>> search(@RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Double priceLessThan) {
        List<Product> result = productService.listAll();
        if (q != null && !q.isBlank())
            result = productService.search(q);
        if (category != null && !category.isBlank())
            result = result.stream()
                    .filter(p -> p.getCategory() != null && p.getCategory().equalsIgnoreCase(category))
                    .toList();
        if (priceLessThan != null)
            result = result.stream()
                    .filter(p -> p.getPrice() <= priceLessThan)
                    .toList();
        return ResponseEntity.ok(result);
    }

    // Create (admin) - multipart form (images optional)
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createMultipart(@RequestPart("product") Product product,
            @RequestPart(value = "images", required = false) MultipartFile[] images) {
        try {
            List<MultipartFile> imagesList = images == null ? null : Arrays.asList(images);
            Product saved = productService.createProduct(product, imagesList);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (IllegalArgumentException | IOException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }

    // Create JSON (admin, no images)
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createJson(@RequestBody Product product) {
        try {
            Product saved = productService.createProduct(product, null);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }

    // Update (admin) - multipart allowed
    @PutMapping(value = "/{id}", consumes = { MediaType.MULTIPART_FORM_DATA_VALUE, MediaType.APPLICATION_JSON_VALUE })
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> update(@PathVariable Long id,
            @RequestPart(value = "product", required = false) Product product,
            @RequestPart(value = "images", required = false) MultipartFile[] images,
            @RequestPart(value = "retainedImageUrls", required = false) List<String> retainedImageUrls) {
        try {
            // if JSON update sent, Spring might call this method with product set.
            List<MultipartFile> imagesList = images == null ? null : Arrays.asList(images);
            Product updated = productService.updateProduct(id, product, imagesList, retainedImageUrls);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException | IOException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        } catch (NoSuchElementException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", ex.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }
}
