package com.salamgym.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookingRequestDTO {
    private Long coachId;
    private LocalDateTime requestedDateTime;
    private String notes;
    private String sessionType; // e.g., "Personal Training", "Group Class", etc.
    private Integer durationMinutes; // session duration in minutes
}
