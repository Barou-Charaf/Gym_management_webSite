package com.salamgym.controller;

import com.salamgym.entity.ChatMessage;
import com.salamgym.dto.ChatMessageDTO;
import com.salamgym.service.ChatService;
import com.salamgym.service.ClientService;
import com.salamgym.service.CoachService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/chat")
public class ChatController {

    private final ChatService chatService;
    private final ClientService clientService;
    private final CoachService coachService;

    public ChatController(ChatService chatService, ClientService clientService, CoachService coachService) {
        this.chatService = chatService;
        this.clientService = clientService;
        this.coachService = coachService;
    }

    // Get conversation between a client and a coach
    @GetMapping("/conversations")
    @PreAuthorize("hasAnyRole('CLIENT','COACH')")
    public ResponseEntity<?> getConversation(@RequestParam Long clientId, @RequestParam Long coachId) {
        List<ChatMessageDTO> msgs = chatService.getConversation(clientId, coachId);
        return ResponseEntity.ok(msgs);
    }

    // Client sends message
    @PostMapping("/client/send")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<?> clientSend(@RequestBody Map<String, Object> body) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            Long clientId = clientService.findByEmail(auth.getName()).orElseThrow().getId();
            Long coachId = Long.valueOf(body.get("coachId").toString());
            String content = body.get("content").toString();
            ChatMessageDTO msg = chatService.sendFromClient(clientId, coachId, content);
            return ResponseEntity.status(HttpStatus.CREATED).body(msg);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    // Coach sends message
    @PostMapping("/coach/send")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<?> coachSend(@RequestBody Map<String, Object> body) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            Long coachId = coachService.findByEmail(auth.getName()).orElseThrow().getId();
            Long clientId = Long.valueOf(body.get("clientId").toString());
            String content = body.get("content").toString();
            ChatMessageDTO msg = chatService.sendFromCoach(coachId, clientId, content);
            return ResponseEntity.status(HttpStatus.CREATED).body(msg);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    // Mark message as read
    @PutMapping("/messages/{id}/read")
    @PreAuthorize("hasAnyRole('CLIENT','COACH')")
    public ResponseEntity<?> markRead(@PathVariable Long id) {
        try {
            chatService.markAsRead(id);
            return ResponseEntity.ok(Map.of("message", "Marked as read"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    // Unread counts
    @GetMapping("/unread-count/client")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<?> unreadClient() {
        Long clientId = clientService.findByEmail(SecurityContextHolder.getContext().getAuthentication().getName())
                .orElseThrow().getId();
        long count = chatService.countUnreadForClient(clientId);
        return ResponseEntity.ok(Map.of("unread", count));
    }

    @GetMapping("/unread-count/coach")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<?> unreadCoach() {
        Long coachId = coachService.findByEmail(SecurityContextHolder.getContext().getAuthentication().getName())
                .orElseThrow().getId();
        long count = chatService.countUnreadForCoach(coachId);
        return ResponseEntity.ok(Map.of("unread", count));
    }

    // Get all conversations for a client
    @GetMapping("/client/conversations")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<?> getClientConversations() {
        try {
            Long clientId = clientService.findByEmail(SecurityContextHolder.getContext().getAuthentication().getName())
                    .orElseThrow().getId();
            return ResponseEntity.ok(chatService.getClientConversations(clientId));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    // Get all conversations for a coach
    @GetMapping("/coach/conversations")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<?> getCoachConversations() {
        try {
            Long coachId = coachService.findByEmail(SecurityContextHolder.getContext().getAuthentication().getName())
                    .orElseThrow().getId();
            return ResponseEntity.ok(chatService.getCoachConversations(coachId));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    // Search conversations by name
    @GetMapping("/search/coach")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<?> searchByClientName(@RequestParam String q) {
        Long coachId = coachService.findByEmail(SecurityContextHolder.getContext().getAuthentication().getName())
                .orElseThrow().getId();
        return ResponseEntity.ok(chatService.searchCoachChatsByClientName(coachId, q));
    }

    @GetMapping("/search/client")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<?> searchByCoachName(@RequestParam String q) {
        Long clientId = clientService.findByEmail(SecurityContextHolder.getContext().getAuthentication().getName())
                .orElseThrow().getId();
        return ResponseEntity.ok(chatService.searchClientChatsByCoachName(clientId, q));
    }
}
