package com.salamgym.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "attendance")
public class Attendance {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;
    private String userFirstName;
    private String userLastName;

    private LocalDateTime checkedAt = LocalDateTime.now();

    private Long recordedByAdminId; // optional

    public Attendance() {}

    // getters / setters
    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getUserFirstName() { return userFirstName; }
    public void setUserFirstName(String userFirstName) { this.userFirstName = userFirstName; }
    public String getUserLastName() { return userLastName; }
    public void setUserLastName(String userLastName) { this.userLastName = userLastName; }
    public LocalDateTime getCheckedAt() { return checkedAt; }
    public void setCheckedAt(LocalDateTime checkedAt) { this.checkedAt = checkedAt; }
    public Long getRecordedByAdminId() { return recordedByAdminId; }
    public void setRecordedByAdminId(Long recordedByAdminId) { this.recordedByAdminId = recordedByAdminId; }
}
