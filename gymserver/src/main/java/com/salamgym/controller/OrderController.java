package com.salamgym.controller;

import com.salamgym.dto.OrderRequestDTO;
import com.salamgym.dto.OrderResponseDTO;
import com.salamgym.entity.Order;
import com.salamgym.service.OrderService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // Public endpoint to create orders
    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody OrderRequestDTO orderRequest) {
        try {
            OrderResponseDTO order = orderService.createOrder(orderRequest);
            return ResponseEntity.status(HttpStatus.CREATED).body(order);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Admin endpoints
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<OrderResponseDTO>> getAllOrders() {
        List<OrderResponseDTO> orders = orderService.getAllOrders();
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<OrderResponseDTO> getOrderById(@PathVariable Long id) {
        Optional<OrderResponseDTO> order = orderService.getOrderById(id);
        return order.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/status/{status}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<OrderResponseDTO>> getOrdersByStatus(@PathVariable String status) {
        List<OrderResponseDTO> orders = orderService.getOrdersByStatus(status);
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<OrderResponseDTO>> searchOrders(@RequestParam String q) {
        List<OrderResponseDTO> orders = orderService.searchOrders(q);
        return ResponseEntity.ok(orders);
    }

    @PutMapping("/{id}/confirm")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> confirmOrder(@PathVariable Long id) {
        try {
            OrderResponseDTO order = orderService.confirmOrder(id);
            return ResponseEntity.ok(order);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> cancelOrder(@PathVariable Long id) {
        try {
            OrderResponseDTO order = orderService.cancelOrder(id);
            return ResponseEntity.ok(order);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}/complete")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> completeOrder(@PathVariable Long id) {
        try {
            OrderResponseDTO order = orderService.completeOrder(id);
            return ResponseEntity.ok(order);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getOrderStats() {
        List<OrderResponseDTO> allOrders = orderService.getAllOrders();
        List<OrderResponseDTO> pendingOrders = orderService.getOrdersByStatus(Order.STATUS_PENDING);
        List<OrderResponseDTO> confirmedOrders = orderService.getOrdersByStatus(Order.STATUS_CONFIRMED);
        List<OrderResponseDTO> completedOrders = orderService.getOrdersByStatus(Order.STATUS_COMPLETED);
        List<OrderResponseDTO> cancelledOrders = orderService.getOrdersByStatus(Order.STATUS_CANCELLED);

        return ResponseEntity.ok(new OrderStats(
                allOrders.size(),
                pendingOrders.size(),
                confirmedOrders.size(),
                completedOrders.size(),
                cancelledOrders.size()));
    }

    // Inner class for order statistics
    public static class OrderStats {
        private int totalOrders;
        private int pendingOrders;
        private int confirmedOrders;
        private int completedOrders;
        private int cancelledOrders;

        public OrderStats(int totalOrders, int pendingOrders, int confirmedOrders, int completedOrders,
                int cancelledOrders) {
            this.totalOrders = totalOrders;
            this.pendingOrders = pendingOrders;
            this.confirmedOrders = confirmedOrders;
            this.completedOrders = completedOrders;
            this.cancelledOrders = cancelledOrders;
        }

        // Getters
        public int getTotalOrders() {
            return totalOrders;
        }

        public int getPendingOrders() {
            return pendingOrders;
        }

        public int getConfirmedOrders() {
            return confirmedOrders;
        }

        public int getCompletedOrders() {
            return completedOrders;
        }

        public int getCancelledOrders() {
            return cancelledOrders;
        }
    }
}