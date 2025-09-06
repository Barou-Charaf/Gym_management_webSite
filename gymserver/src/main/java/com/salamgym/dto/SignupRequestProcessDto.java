package com.salamgym.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class SignupRequestProcessDto {

    @NotNull(message = "Request ID is required")
    private Long requestId;

    @NotBlank(message = "Action is required")
    private String action; // "approve" or "reject"

    @Size(max = 500, message = "Rejection reason cannot exceed 500 characters")
    private String rejectionReason; // Only required for rejection

    // Constructors
    public SignupRequestProcessDto() {
    }

    public SignupRequestProcessDto(Long requestId, String action, String rejectionReason) {
        this.requestId = requestId;
        this.action = action;
        this.rejectionReason = rejectionReason;
    }

    // Getters and Setters
    public Long getRequestId() {
        return requestId;
    }

    public void setRequestId(Long requestId) {
        this.requestId = requestId;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    // Helper methods
    public boolean isApprove() {
        return "approve".equalsIgnoreCase(action);
    }

    public boolean isReject() {
        return "reject".equalsIgnoreCase(action);
    }
}
