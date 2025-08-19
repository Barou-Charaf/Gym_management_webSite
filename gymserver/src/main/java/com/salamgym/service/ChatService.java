package com.salamgym.service;

import com.salamgym.entity.ChatMessage;
import com.salamgym.entity.Client;
import com.salamgym.entity.Coach;
import com.salamgym.repository.ChatMessageRepository;
import com.salamgym.repository.ClientRepository;
import com.salamgym.repository.CoachRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ChatService {

    private final ChatMessageRepository chatRepo;
    private final ClientRepository clientRepo;
    private final CoachRepository coachRepo;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatService(ChatMessageRepository chatRepo, ClientRepository clientRepo, CoachRepository coachRepo,
            SimpMessagingTemplate messagingTemplate) {
        this.chatRepo = chatRepo;
        this.clientRepo = clientRepo;
        this.coachRepo = coachRepo;
        this.messagingTemplate = messagingTemplate;
    }

    public List<ChatMessage> getConversation(Long clientId, Long coachId) {
        return chatRepo.findByClient_IdAndCoach_IdOrderByCreatedAtAsc(clientId, coachId);
    }

    @Transactional
    public ChatMessage sendFromClient(Long clientId, Long coachId, String content) {
        Client client = clientRepo.findById(clientId).orElseThrow(() -> new RuntimeException("Client not found"));
        Coach coach = coachRepo.findById(coachId).orElseThrow(() -> new RuntimeException("Coach not found"));
        ChatMessage msg = new ChatMessage();
        msg.setClient(client);
        msg.setCoach(coach);
        msg.setFromClient(true);
        msg.setContent(content);
        msg.setReadFlag(false);
        msg.setCreatedAt(LocalDateTime.now());
        ChatMessage saved = chatRepo.save(msg);

        // notify coach
        messagingTemplate.convertAndSendToUser(coach.getEmail(), "/queue/chat", saved);
        return saved;
    }

    @Transactional
    public ChatMessage sendFromCoach(Long coachId, Long clientId, String content) {
        Coach coach = coachRepo.findById(coachId).orElseThrow(() -> new RuntimeException("Coach not found"));
        Client client = clientRepo.findById(clientId).orElseThrow(() -> new RuntimeException("Client not found"));
        ChatMessage msg = new ChatMessage();
        msg.setClient(client);
        msg.setCoach(coach);
        msg.setFromClient(false);
        msg.setContent(content);
        msg.setReadFlag(false);
        msg.setCreatedAt(LocalDateTime.now());
        ChatMessage saved = chatRepo.save(msg);

        // notify client
        messagingTemplate.convertAndSendToUser(client.getEmail(), "/queue/chat", saved);
        return saved;
    }

    @Transactional
    public void markAsRead(Long messageId) {
        ChatMessage msg = chatRepo.findById(messageId).orElseThrow(() -> new RuntimeException("Message not found"));
        msg.setReadFlag(true);
        msg.setReadAt(LocalDateTime.now());
        chatRepo.save(msg);
    }

    public long countUnreadForCoach(Long coachId) {
        return chatRepo.countUnreadForCoach(coachId);
    }

    public long countUnreadForClient(Long clientId) {
        return chatRepo.countUnreadForClient(clientId);
    }

    public List<ChatMessage> searchCoachChatsByClientName(Long coachId, String q) {
        return chatRepo.searchCoachChatByClientName(coachId, q);
    }

    public List<ChatMessage> searchClientChatsByCoachName(Long clientId, String q) {
        return chatRepo.searchClientChatByCoachName(clientId, q);
    }
}
