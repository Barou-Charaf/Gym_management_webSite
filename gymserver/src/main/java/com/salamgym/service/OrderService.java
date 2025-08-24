package com.salamgym.service;

import com.salamgym.dto.OrderRequestDTO;
import com.salamgym.dto.OrderResponseDTO;
import com.salamgym.dto.BuyerResponseDTO;
import com.salamgym.dto.OrderItemResponseDTO;
import com.salamgym.dto.ProductResponseDTO;
import com.salamgym.entity.Buyer;
import com.salamgym.entity.Order;
import com.salamgym.entity.OrderItem;
import com.salamgym.entity.Product;
import com.salamgym.repository.BuyerRepository;
import com.salamgym.repository.OrderItemRepository;
import com.salamgym.repository.OrderRepository;
import com.salamgym.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final BuyerRepository buyerRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductRepository productRepository;

    public OrderService(OrderRepository orderRepository,
            BuyerRepository buyerRepository,
            OrderItemRepository orderItemRepository,
            ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.buyerRepository = buyerRepository;
        this.orderItemRepository = orderItemRepository;
        this.productRepository = productRepository;
    }

    @Transactional
    public OrderResponseDTO createOrder(OrderRequestDTO orderRequest) {
        // Create or find buyer
        Buyer buyer = createOrFindBuyer(orderRequest.getBuyerInfo());

        // Calculate total amount and validate stock
        BigDecimal totalAmount = BigDecimal.ZERO;
        for (OrderRequestDTO.OrderItemRequest itemRequest : orderRequest.getItems()) {
            Product product = productRepository.findById(itemRequest.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found: " + itemRequest.getProductId()));

            if (product.getQuantity() < itemRequest.getQuantity()) {
                throw new RuntimeException("Insufficient stock for product: " + product.getName());
            }

            totalAmount = totalAmount.add(BigDecimal.valueOf(product.getPrice() * itemRequest.getQuantity()));
        }

        // Create order
        Order order = new Order(buyer, totalAmount);
        order = orderRepository.save(order);

        // Create order items and update stock
        for (OrderRequestDTO.OrderItemRequest itemRequest : orderRequest.getItems()) {
            Product product = productRepository.findById(itemRequest.getProductId()).get();

            OrderItem orderItem = new OrderItem(
                    order,
                    product,
                    itemRequest.getQuantity(),
                    BigDecimal.valueOf(product.getPrice()),
                    BigDecimal.valueOf(product.getPrice() * itemRequest.getQuantity()),
                    BigDecimal.valueOf(product.getPrice()));
            orderItemRepository.save(orderItem);

            // Update product stock (will be subtracted when order is confirmed)
            // For now, we just save the order as PENDING
        }

        return convertToDTO(order);
    }

    private Buyer createOrFindBuyer(OrderRequestDTO.BuyerInfo buyerInfo) {
        // Try to find existing buyer by email
        Optional<Buyer> existingBuyer = buyerRepository.findByEmail(buyerInfo.getEmail());
        if (existingBuyer.isPresent()) {
            return existingBuyer.get();
        }

        // Create new buyer
        Buyer buyer = new Buyer(
                buyerInfo.getFirstName(),
                buyerInfo.getLastName(),
                buyerInfo.getPhoneNumber(),
                buyerInfo.getEmail(),
                buyerInfo.getLocation());
        return buyerRepository.save(buyer);
    }

    public List<OrderResponseDTO> getAllOrders() {
        List<Order> orders = orderRepository.findByOrderByCreatedAtDesc();
        return orders.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public Optional<OrderResponseDTO> getOrderById(Long id) {
        Optional<Order> order = orderRepository.findById(id);
        return order.map(this::convertToDTO);
    }

    public List<OrderResponseDTO> getOrdersByStatus(String status) {
        List<Order> orders = orderRepository.findByStatus(status);
        return orders.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<OrderResponseDTO> searchOrders(String query) {
        List<Order> results = orderRepository.findByBuyerNameContaining(query);
        if (results.isEmpty()) {
            results = orderRepository.findByBuyerEmailContaining(query);
        }
        if (results.isEmpty()) {
            results = orderRepository.findByBuyerPhoneContaining(query);
        }
        return results.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public OrderResponseDTO confirmOrder(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (!Order.STATUS_PENDING.equals(order.getStatus())) {
            throw new RuntimeException("Order cannot be confirmed. Current status: " + order.getStatus());
        }

        // Update stock for each item
        for (OrderItem orderItem : order.getOrderItems()) {
            Product product = orderItem.getProduct();
            int newQuantity = product.getQuantity() - orderItem.getQuantity();

            if (newQuantity < 0) {
                throw new RuntimeException("Insufficient stock for product: " + product.getName());
            }

            product.setQuantity(newQuantity);
            productRepository.save(product);
        }

        order.setStatus(Order.STATUS_CONFIRMED);
        order.setUpdatedAt(LocalDateTime.now());
        Order savedOrder = orderRepository.save(order);
        return convertToDTO(savedOrder);
    }

    @Transactional
    public OrderResponseDTO cancelOrder(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (Order.STATUS_CANCELLED.equals(order.getStatus())) {
            throw new RuntimeException("Order is already cancelled");
        }

        // If order was confirmed, restore stock
        if (Order.STATUS_CONFIRMED.equals(order.getStatus())) {
            for (OrderItem orderItem : order.getOrderItems()) {
                Product product = orderItem.getProduct();
                product.setQuantity(product.getQuantity() + orderItem.getQuantity());
                productRepository.save(product);
            }
        }

        order.setStatus(Order.STATUS_CANCELLED);
        order.setUpdatedAt(LocalDateTime.now());
        Order savedOrder = orderRepository.save(order);
        return convertToDTO(savedOrder);
    }

    @Transactional
    public OrderResponseDTO completeOrder(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (!Order.STATUS_CONFIRMED.equals(order.getStatus())) {
            throw new RuntimeException("Order must be confirmed before it can be completed");
        }

        order.setStatus(Order.STATUS_COMPLETED);
        order.setUpdatedAt(LocalDateTime.now());
        Order savedOrder = orderRepository.save(order);
        return convertToDTO(savedOrder);
    }

    public List<Order> getOrdersByDateRange(LocalDateTime start, LocalDateTime end) {
        return orderRepository.findByCreatedAtBetween(start, end);
    }

    // Helper methods to convert entities to DTOs
    private OrderResponseDTO convertToDTO(Order order) {
        BuyerResponseDTO buyerDTO = convertBuyerToDTO(order.getBuyer());
        List<OrderItemResponseDTO> orderItemsDTO = order.getOrderItems().stream()
                .map(this::convertOrderItemToDTO)
                .collect(Collectors.toList());

        return new OrderResponseDTO(
                order.getId(),
                buyerDTO,
                order.getTotalAmount(),
                order.getStatus(),
                order.getCreatedAt(),
                order.getUpdatedAt(),
                orderItemsDTO);
    }

    private BuyerResponseDTO convertBuyerToDTO(Buyer buyer) {
        return new BuyerResponseDTO(
                buyer.getId(),
                buyer.getFirstName(),
                buyer.getLastName(),
                buyer.getPhoneNumber(),
                buyer.getEmail(),
                buyer.getLocation(),
                buyer.getCreatedAt());
    }

    private OrderItemResponseDTO convertOrderItemToDTO(OrderItem orderItem) {
        ProductResponseDTO productDTO = convertProductToDTO(orderItem.getProduct());
        return new OrderItemResponseDTO(
                orderItem.getId(),
                productDTO,
                orderItem.getQuantity(),
                orderItem.getUnitPrice(),
                orderItem.getTotalPrice(),
                orderItem.getPrice());
    }

    private ProductResponseDTO convertProductToDTO(Product product) {
        return new ProductResponseDTO(
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getCategory(),
                product.getPrice(),
                product.getQuantity(),
                product.getStatus(),
                product.getImageUrls(),
                product.getCreatedAt(),
                product.getUpdatedAt());
    }
}