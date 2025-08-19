package com.salamgym.repository;

import com.salamgym.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByCategoryIgnoreCase(String category);

    @Query("SELECT p FROM Product p WHERE lower(p.name) LIKE lower(concat('%', :q, '%')) OR lower(p.description) LIKE lower(concat('%', :q, '%'))")
    List<Product> searchByNameOrDescription(@Param("q") String q);

    List<Product> findByPriceLessThan(double price);
}
