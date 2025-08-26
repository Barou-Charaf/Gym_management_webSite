package com.salamgym.repository;

import com.salamgym.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByRecipient(String recipient);

    List<Notification> findByRecipientIn(List<String> recipients);

    List<Notification> findByRecipientAndReadFlagFalse(String recipient);

    int countByRecipientAndReadFlagFalse(String recipient);

    int countByRecipientInAndReadFlagFalse(List<String> recipients);
}
