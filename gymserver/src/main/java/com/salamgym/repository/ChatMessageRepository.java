package com.salamgym.repository;

import com.salamgym.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    List<ChatMessage> findByClient_IdAndCoach_IdOrderByCreatedAtAsc(Long clientId, Long coachId);

    @Query("SELECT m FROM ChatMessage m WHERE m.client.id = :clientId")
    List<ChatMessage> findByClientId(@Param("clientId") Long clientId);

    @Query("SELECT COUNT(m) FROM ChatMessage m WHERE m.coach.id = :coachId AND m.readFlag = false")
    long countUnreadForCoach(@Param("coachId") Long coachId);

    @Query("SELECT COUNT(m) FROM ChatMessage m WHERE m.client.id = :clientId AND m.readFlag = false")
    long countUnreadForClient(@Param("clientId") Long clientId);

    @Query("SELECT m FROM ChatMessage m WHERE m.coach.id = :coachId AND LOWER(CONCAT(m.client.firstName,' ',m.client.lastName)) LIKE LOWER(CONCAT('%',:q,'%')) ORDER BY m.createdAt DESC")
    List<ChatMessage> searchCoachChatByClientName(@Param("coachId") Long coachId, @Param("q") String q);

    @Query("SELECT m FROM ChatMessage m WHERE m.client.id = :clientId AND LOWER(CONCAT(m.coach.firstName,' ',m.coach.lastName)) LIKE LOWER(CONCAT('%',:q,'%')) ORDER BY m.createdAt DESC")
    List<ChatMessage> searchClientChatByCoachName(@Param("clientId") Long clientId, @Param("q") String q);

    @Query("SELECT m FROM ChatMessage m WHERE m.coach.id = :coachId")
    List<ChatMessage> findByCoachId(@Param("coachId") Long coachId);

    // Delete methods for cascade deletion
    void deleteByCoach_Id(Long coachId);
}
