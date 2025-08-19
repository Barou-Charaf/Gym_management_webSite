package com.salamgym.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.nio.file.Files;
import java.nio.file.Paths;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendEmail(String to, String subject, String htmlContent) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);

            mailSender.send(message);
        } catch (MessagingException e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to send email: " + e.getMessage());
        }
    }

    public void sendTemplateEmail(String to, String subject, String firstName, String email, String password) {
        try {
            String templatePath = new ClassPathResource("templates/welcome-email.html").getFile().getPath();
            String htmlContent = new String(Files.readAllBytes(Paths.get(templatePath)));

            htmlContent = htmlContent.replace("{firstName}", firstName)
                    .replace("{email}", email)
                    .replace("{password}", password);

            sendEmail(to, subject, htmlContent);

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to send template email: " + e.getMessage());
        }
    }

    public void sendClientWelcomeEmail(String to, String firstName, String email, String password) {
        try {
            String templatePath = new ClassPathResource("templates/client-welcome-email.html").getFile().getPath();
            String htmlContent = new String(Files.readAllBytes(Paths.get(templatePath)));

            htmlContent = htmlContent.replace("{firstName}", firstName)
                    .replace("{email}", email)
                    .replace("{password}", password);

            sendEmail(to, "🏋️‍♂️ Welcome to Our Gym - Your Account is Ready!", htmlContent);

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to send client welcome email: " + e.getMessage());
        }
    }

    public void sendCoachWelcomeEmail(String to, String firstName, String email, String password, Long gymId) {
        try {
            String templatePath = new ClassPathResource("templates/coach-welcome-email.html").getFile().getPath();
            String htmlContent = new String(Files.readAllBytes(Paths.get(templatePath)));

            htmlContent = htmlContent.replace("{firstName}", firstName)
                    .replace("{email}", email)
                    .replace("{password}", password)
                    .replace("{gymId}", gymId != null ? gymId.toString() : "Not assigned");

            sendEmail(to, "💪 Welcome Coach - Your Account is Ready!", htmlContent);

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to send coach welcome email: " + e.getMessage());
        }
    }

    public void sendPasswordResetEmail(String to, String firstName, String newPassword) {
        try {
            String htmlContent = """
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Password Reset</title>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                        .password-box { background: #e8f5e8; border: 2px solid #4CAF50; border-radius: 8px; padding: 15px; margin: 20px 0; text-align: center; font-size: 18px; font-weight: bold; color: #2E7D32; }
                        .warning { background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 5px; padding: 15px; margin: 20px 0; }
                        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>🔐 Password Reset Request</h1>
                            <p>Your gym account password has been reset</p>
                        </div>
                        <div class="content">
                            <h2>Hello {firstName}!</h2>
                            <p>We received a request to reset your password for your gym account.</p>
                            <p>Your new password is:</p>
                            <div class="password-box">
                                {newPassword}
                            </div>
                            <div class="warning">
                                <strong>⚠️ Security Notice:</strong><br>
                                • Please change this password immediately after logging in<br>
                                • Do not share this password with anyone<br>
                                • If you didn't request this reset, please contact support immediately
                            </div>
                            <p>You can now log in to your account using your email and this new password.</p>
                            <p>For security reasons, we recommend changing your password to something you can remember easily.</p>
                        </div>
                        <div class="footer">
                            <p>This is an automated message from your gym management system.</p>
                            <p>If you have any questions, please contact our support team.</p>
                        </div>
                    </div>
                </body>
                </html>
                """;

            htmlContent = htmlContent.replace("{firstName}", firstName)
                    .replace("{newPassword}", newPassword);

            sendEmail(to, "🔐 Password Reset - Your Gym Account", htmlContent);

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to send password reset email: " + e.getMessage());
        }
    }
}
