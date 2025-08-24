package com.salamgym.repository;

import com.salamgym.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByStatus(String status);

    List<Order> findByBuyerId(Long buyerId);

    List<Order> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    @Query("SELECT o FROM Order o WHERE o.buyer.firstName LIKE %:name% OR o.buyer.lastName LIKE %:name%")
    List<Order> findByBuyerNameContaining(@Param("name") String name);

    @Query("SELECT o FROM Order o WHERE o.buyer.email LIKE %:email%")
    List<Order> findByBuyerEmailContaining(@Param("email") String email);

    @Query("SELECT o FROM Order o WHERE o.buyer.phoneNumber LIKE %:phone%")
    List<Order> findByBuyerPhoneContaining(@Param("phone") String phone);

    List<Order> findByOrderByCreatedAtDesc();
}