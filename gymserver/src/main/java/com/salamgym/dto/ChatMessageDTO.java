package com.salamgym.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessageDTO {
    private Long id;
    private Long clientId;
    private String clientName;
    private Long coachId;
    private String coachName;
    private String coachProfilePictureUrl;
    private boolean isFromClient;
    private String content;
    private boolean readFlag;
    private LocalDateTime readAt;
    private LocalDateTime createdAt;
}
