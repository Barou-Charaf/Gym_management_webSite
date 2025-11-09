package com.salamgym.service;

import com.salamgym.entity.ChatMessage;
import com.salamgym.entity.Client;
import com.salamgym.entity.Coach;
import com.salamgym.repository.ChatMessageRepository;
import com.salamgym.repository.ClientRepository;
import com.salamgym.repository.CoachRepository;
import com.salamgym.dto.ChatMessageDTO;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ChatService {

    private final ChatMessageRepository chatRepo;
    private final ClientRepository clientRepo;
    private final CoachRepository coachRepo;
    private final SimpMessagingTemplate messagingTemplate;
    private final ChatCryptoService chatCryptoService;

    public ChatService(ChatMessageRepository chatRepo, ClientRepository clientRepo, CoachRepository coachRepo,
            SimpMessagingTemplate messagingTemplate, ChatCryptoService chatCryptoService) {
        this.chatRepo = chatRepo;
        this.clientRepo = clientRepo;
        this.coachRepo = coachRepo;
        this.messagingTemplate = messagingTemplate;
        this.chatCryptoService = chatCryptoService;
    }

    public List<ChatMessageDTO> getConversation(Long clientId, Long coachId) {
        List<ChatMessage> messages = chatRepo.findByClient_IdAndCoach_IdOrderByCreatedAtAsc(clientId, coachId);
        return messages.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Transactional
    public ChatMessageDTO sendFromClient(Long clientId, Long coachId, String content) {
        Client client = clientRepo.findById(clientId).orElseThrow(() -> new RuntimeException("Client not found"));
        Coach coach = coachRepo.findById(coachId).orElseThrow(() -> new RuntimeException("Coach not found"));
        ChatMessage msg = new ChatMessage();
        msg.setClient(client);
        msg.setCoach(coach);
        msg.setFromClient(true);
        msg.setContent(chatCryptoService.encryptIfEnabled(content));
        msg.setReadFlag(false);
        msg.setCreatedAt(LocalDateTime.now());
        ChatMessage saved = chatRepo.save(msg);

        ChatMessageDTO dto = convertToDTO(saved);
        System.out.println("🚀 BROADCASTING to coach: " + coach.getEmail() + " -> /queue/chat");
        System.out.println("🚀 BROADCASTING to client: " + client.getEmail() + " -> /queue/chat");
        System.out.println("📨 Message content: " + dto.getContent());
        messagingTemplate.convertAndSendToUser(coach.getEmail(), "/queue/chat", dto);
        messagingTemplate.convertAndSendToUser(client.getEmail(), "/queue/chat", dto);
        return dto;
    }

    @Transactional
    public ChatMessageDTO sendFromCoach(Long coachId, Long clientId, String content) {
        Coach coach = coachRepo.findById(coachId).orElseThrow(() -> new RuntimeException("Coach not found"));
        Client client = clientRepo.findById(clientId).orElseThrow(() -> new RuntimeException("Client not found"));
        ChatMessage msg = new ChatMessage();
        msg.setClient(client);
        msg.setCoach(coach);
        msg.setFromClient(false);
        msg.setContent(chatCryptoService.encryptIfEnabled(content));
        msg.setReadFlag(false);
        msg.setCreatedAt(LocalDateTime.now());
        ChatMessage saved = chatRepo.save(msg);

        ChatMessageDTO dto = convertToDTO(saved);
        System.out.println("🚀 BROADCASTING to client: " + client.getEmail() + " -> /queue/chat");
        System.out.println("🚀 BROADCASTING to coach: " + coach.getEmail() + " -> /queue/chat");
        System.out.println("📨 Message content: " + dto.getContent());
        messagingTemplate.convertAndSendToUser(client.getEmail(), "/queue/chat", dto);
        messagingTemplate.convertAndSendToUser(coach.getEmail(), "/queue/chat", dto);
        return dto;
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

    public List<ChatMessageDTO> searchCoachChatsByClientName(Long coachId, String q) {
        List<ChatMessage> messages = chatRepo.searchCoachChatByClientName(coachId, q);
        return messages.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<ChatMessageDTO> searchClientChatsByCoachName(Long clientId, String q) {
        List<ChatMessage> messages = chatRepo.searchClientChatByCoachName(clientId, q);
        return messages.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<ChatMessageDTO> getClientConversations(Long clientId) {
        List<ChatMessage> messages = chatRepo.findByClientId(clientId);
        return messages.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<ChatMessageDTO> getCoachConversations(Long coachId) {
        List<ChatMessage> messages = chatRepo.findByCoachId(coachId);
        return messages.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    private ChatMessageDTO convertToDTO(ChatMessage message) {
        String decrypted = chatCryptoService.decryptIfEncrypted(message.getContent());
        return new ChatMessageDTO(
                message.getId(),
                message.getClient().getId(),
                message.getClient().getFirstName() + " " + message.getClient().getLastName(),
                message.getCoach().getId(),
                message.getCoach().getFirstName() + " " + message.getCoach().getLastName(),
                message.getCoach().getProfilePictureUrl(),
                message.isFromClient(),
                decrypted,
                message.isReadFlag(),
                message.getReadAt(),
                message.getCreatedAt());
    }
}
