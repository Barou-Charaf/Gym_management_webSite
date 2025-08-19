package com.salamgym.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // recipient can be actual username/email OR the special value "ADMIN" to target admins
    private String recipient;

    private String title;
    @Column(length = 2000)
    private String body;

    private boolean readFlag = false;

    private LocalDateTime createdAt = LocalDateTime.now();
}
