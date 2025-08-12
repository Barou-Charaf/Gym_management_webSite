// MessageRepository.java - FIXED: Removed invalid methods
package com.salamgym.repository;

import com.salamgym.entity.Message;
import com.salamgym.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {
    List<Message> findBySenderId(Long senderId);
    List<Message> findByRecipientId(Long recipientId);
    List<Message> findBySenderAndRecipient(User sender, User recipient);
}