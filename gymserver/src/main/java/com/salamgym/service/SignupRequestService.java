package com.salamgym.service;

import com.salamgym.dto.SignupRequestDto;
import com.salamgym.dto.SignupRequestProcessDto;
import com.salamgym.entity.Client;
import com.salamgym.entity.SignupRequest;
import com.salamgym.repository.ClientRepository;
import com.salamgym.repository.SignupRequestRepository;
import com.salamgym.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class SignupRequestService {

    @Autowired
    private SignupRequestRepository signupRequestRepository;

    @Autowired
    private ClientRepository clientRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ClientService clientService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public SignupRequest createSignupRequest(SignupRequestDto dto) {
        // Check if email already exists in any user (admin, coach, or client)
        if (userRepository.findByEmail(dto.getEmail()).isPresent()) {
            throw new RuntimeException(
                    "An account with this email already exists. Please use a different email address or contact support if you believe this is an error.");
        }

        // Check if there's already a pending or approved signup request with this email
        if (signupRequestRepository.existsByEmailAndStatusPendingOrApproved(dto.getEmail())) {
            throw new RuntimeException(
                    "A signup request with this email is already pending or has been approved. Please wait for admin approval or use a different email address.");
        }

        // Create new signup request
        SignupRequest signupRequest = new SignupRequest();
        signupRequest.setFirstName(dto.getFirstName());
        signupRequest.setLastName(dto.getLastName());
        signupRequest.setEmail(dto.getEmail());
        signupRequest.setPhone(dto.getPhone());
        signupRequest.setBio(dto.getBio());
        signupRequest.setStatus(SignupRequest.SignupStatus.PENDING);

        return signupRequestRepository.save(signupRequest);
    }

    public List<SignupRequest> getAllPendingRequests() {
        return signupRequestRepository.findPendingRequestsOrderedByDate();
    }

    public List<SignupRequest> getAllRequests() {
        return signupRequestRepository.findAll();
    }

    public Optional<SignupRequest> getRequestById(Long id) {
        return signupRequestRepository.findById(id);
    }

    public long getPendingRequestsCount() {
        return signupRequestRepository.countPendingRequests();
    }

    public SignupRequest processSignupRequest(SignupRequestProcessDto dto, String adminEmail) {
        Optional<SignupRequest> requestOpt = signupRequestRepository.findById(dto.getRequestId());
        if (requestOpt.isEmpty()) {
            throw new RuntimeException("Signup request not found");
        }

        SignupRequest signupRequest = requestOpt.get();
        if (!signupRequest.isPending()) {
            throw new RuntimeException("Signup request has already been processed");
        }

        signupRequest.setProcessedAt(LocalDateTime.now());
        signupRequest.setProcessedBy(adminEmail);

        if (dto.isApprove()) {
            return approveSignupRequest(signupRequest);
        } else if (dto.isReject()) {
            return rejectSignupRequest(signupRequest, dto.getRejectionReason());
        } else {
            throw new RuntimeException("Invalid action. Must be 'approve' or 'reject'");
        }
    }

    private SignupRequest approveSignupRequest(SignupRequest signupRequest) {
        try {
            // Generate random password
            String password = UUID.randomUUID().toString().replace("-", "").substring(0, 12);

            // Create client account
            Client client = new Client();
            client.setFirstName(signupRequest.getFirstName());
            client.setLastName(signupRequest.getLastName());
            client.setEmail(signupRequest.getEmail());
            client.setPhoneNumber(signupRequest.getPhone());
            client.setBio(signupRequest.getBio());
            client.setPassword(passwordEncoder.encode(password));

            // Save client
            client = clientRepository.save(client);

            // Update signup request status
            signupRequest.setStatus(SignupRequest.SignupStatus.APPROVED);
            signupRequest = signupRequestRepository.save(signupRequest);

            // Send welcome email with credentials
            try {
                emailService.sendClientWelcomeEmail(
                        client.getEmail(),
                        client.getFirstName(),
                        client.getEmail(),
                        password);
                System.out.println("Welcome email sent to: " + client.getEmail() + " - Password: " + password);
            } catch (Exception e) {
                System.err.println("Failed to send welcome email: " + e.getMessage());
                // Don't fail the whole process if email fails
            }

            return signupRequest;

        } catch (Exception e) {
            throw new RuntimeException("Failed to approve signup request: " + e.getMessage(), e);
        }
    }

    private SignupRequest rejectSignupRequest(SignupRequest signupRequest, String rejectionReason) {
        // Send rejection email first (before deleting)
        try {
            sendRejectionEmail(signupRequest, rejectionReason);
        } catch (Exception e) {
            System.err.println("Failed to send rejection email: " + e.getMessage());
            // Don't fail the whole process if email fails
        }

        // Delete the signup request instead of marking as rejected
        // This allows the user to submit a new signup request later
        signupRequestRepository.delete(signupRequest);

        return signupRequest; // Return the deleted object for response
    }

    private void sendRejectionEmail(SignupRequest signupRequest, String rejectionReason) {
        String subject = "Signup Request Update";
        String htmlContent = """
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Signup Request Update</title>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            background-color: #f6f6f6;
                            margin: 0;
                            padding: 20px;
                        }
                        .container {
                            max-width: 500px;
                            margin: 0 auto;
                            background-color: #ffffff;
                            border-radius: 8px;
                            overflow: hidden;
                            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                        }
                        .header {
                            background-color: #c53445;
                            padding: 20px;
                            text-align: center;
                            color: white;
                        }
                        .content {
                            padding: 30px;
                            color: #333333;
                            line-height: 1.6;
                        }
                        .reason {
                            background-color: #f8f9fa;
                            border-left: 4px solid #c53445;
                            padding: 15px;
                            margin: 20px 0;
                        }
                        .footer {
                            background-color: #f8f9fa;
                            padding: 20px;
                            text-align: center;
                            color: #6c757d;
                            font-size: 12px;
                            border-top: 1px solid #dee2e6;
                        }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1 style="margin: 0; font-size: 24px;">Signup Request Update</h1>
                        </div>
                        <div class="content">
                            <p>Hello {firstName},</p>
                            <p>Thank you for your interest in joining SALAM GYM. Unfortunately, we are unable to approve your signup request at this time.</p>
                            {reasonSection}
                            <p>If you have any questions or would like to submit a new request, please feel free to contact us.</p>
                        </div>
                        <div class="footer">
                            <p style="margin: 0;">This message was sent by ASEDR Association</p>
                        </div>
                    </div>
                </body>
                </html>
                """;

        // Add reason section if provided
        String reasonSection = "";
        if (rejectionReason != null && !rejectionReason.trim().isEmpty()) {
            reasonSection = "<div class=\"reason\"><strong>Reason:</strong> " + rejectionReason
                    + "</div>";
        }

        htmlContent = htmlContent.replace("{firstName}", signupRequest.getFirstName())
                .replace("{reasonSection}", reasonSection);

        emailService.sendEmail(signupRequest.getEmail(), subject, htmlContent);
    }

    public void deleteSignupRequest(Long id) {
        signupRequestRepository.deleteById(id);
    }
}
