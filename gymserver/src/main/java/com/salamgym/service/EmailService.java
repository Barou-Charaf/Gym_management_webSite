package com.salamgym.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.mail.MailPreparationException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

@Service
public class EmailService {
    private final JavaMailSender mailSender;
    private final String from;

    public EmailService(JavaMailSender mailSender, @Value("${spring.mail.username:}") String from) {
        this.mailSender = mailSender;
        this.from = from.trim();
    }

    public void sendEmail(String to, String subject, String htmlContent) {
        if (from.isBlank()) {
            throw new MailPreparationException("Email is not configured: set SPRING_MAIL_USERNAME and SPRING_MAIL_PASSWORD.");
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(from);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);
            mailSender.send(message);
        } catch (MessagingException e) {
            throw new MailPreparationException("Unable to prepare email", e);
        }
        // SMTP errors propagate to the caller, which decides whether account creation can continue.
    }

    static String readTemplate(Resource resource) {
        // Resources live inside app.jar in Docker; they are not regular filesystem files.
        try (InputStream input = resource.getInputStream()) {
            return new String(input.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new MailPreparationException("Unable to read email template: " + resource.getFilename(), e);
        }
    }

    private String welcomeTemplate(String filename, String firstName, String email, String password) {
        return readTemplate(new ClassPathResource("templates/" + filename))
                .replace("{firstName}", html(firstName))
                .replace("{email}", html(email))
                .replace("{password}", html(password));
    }

    private static String html(String value) {
        return HtmlUtils.htmlEscape(value == null ? "" : value, StandardCharsets.UTF_8.name());
    }

    public void sendTemplateEmail(String to, String subject, String firstName, String email, String password) {
        sendEmail(to, subject, welcomeTemplate("welcome-email.html", firstName, email, password));
    }

    public void sendClientWelcomeEmail(String to, String firstName, String email, String password) {
        sendEmail(to, "Your Account Credentials", welcomeTemplate("client-welcome-email.html", firstName, email, password));
    }

    public void sendCoachWelcomeEmail(String to, String firstName, String email, String password, Long gymId) {
        String content = welcomeTemplate("coach-welcome-email.html", firstName, email, password)
                .replace("{gymId}", gymId == null ? "Not assigned" : gymId.toString());
        sendEmail(to, "Your Account Credentials", content);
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
                            body {
                                font-family: Arial, sans-serif;
                                background-color: #f6f6f6;
                                margin: 0;
                                padding: 20px;
                                -webkit-text-size-adjust: 100%;
                                -ms-text-size-adjust: 100%;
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
                            .credentials {
                                background-color: #f8f9fa;
                                border: 1px solid #dee2e6;
                                border-radius: 6px;
                                padding: 20px;
                                margin: 20px 0;
                            }
                            .credential-item {
                                margin: 10px 0;
                                font-size: 16px;
                            }
                            .label {
                                font-weight: bold;
                                color: #495057;
                            }
                            .value {
                                color: #212529;
                                margin-left: 10px;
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
                                <h1 style="margin: 0; font-size: 24px;">Password Reset</h1>
                            </div>

                            <div class="content">
                                <p>Hello {firstName},</p>

                                <p>Your password has been reset. Here is your new password:</p>

                                <div class="credentials">
                                    <div class="credential-item">
                                        <span class="label">New Password:</span>
                                        <span class="value">{newPassword}</span>
                                    </div>
                                </div>

                                <p>Please change your password after logging in for security purposes.</p>
                            </div>

                            <div class="footer">
                                <p style="margin: 0;">This message was sent by ASEDR Association</p>
                            </div>
                        </div>
                    </body>
                    </html>
                    """;

            htmlContent = htmlContent.replace("{firstName}", firstName)
                    .replace("{newPassword}", newPassword);

            sendEmail(to, "Password Reset", htmlContent);

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to send password reset email: " + e.getMessage());
        }
    }

    public void sendVerificationCodeEmail(String to, String firstName, String code) {
        try {
            String htmlContent = """
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="UTF-8">
                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                        <title>Password Reset Verification</title>
                        <style>
                            body {
                                font-family: Arial, sans-serif;
                                background-color: #f6f6f6;
                                margin: 0;
                                padding: 20px;
                                -webkit-text-size-adjust: 100%;
                                -ms-text-size-adjust: 100%;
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
                                text-align: center;
                            }
                            .verification-code {
                                background-color: #f8f9fa;
                                border: 2px solid #c53445;
                                border-radius: 8px;
                                padding: 20px;
                                margin: 20px 0;
                                font-size: 32px;
                                font-weight: bold;
                                color: #c53445;
                                letter-spacing: 8px;
                                text-align: center;
                            }
                            .expiry-info {
                                background-color: #fff3cd;
                                border: 1px solid #ffeaa7;
                                border-radius: 6px;
                                padding: 15px;
                                margin: 20px 0;
                                color: #856404;
                                font-size: 14px;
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
                                <h1 style="margin: 0; font-size: 24px;">Password Reset Verification</h1>
                            </div>

                            <div class="content">
                                <p>Hello {firstName},</p>

                                <p>You requested a password reset. Please use the verification code below to continue:</p>

                                <div class="verification-code">
                                    {code}
                                </div>

                                <div class="expiry-info">
                                    <strong>⚠️ Important:</strong> This code will expire in 15 minutes and can only be used once.
                                </div>

                                <p>If you didn't request this password reset, please ignore this email.</p>
                            </div>

                            <div class="footer">
                                <p style="margin: 0;">This message was sent by ASEDR Association</p>
                            </div>
                        </div>
                    </body>
                    </html>
                    """;

            htmlContent = htmlContent.replace("{firstName}", firstName)
                    .replace("{code}", code);

            sendEmail(to, "Password Reset Verification Code", htmlContent);

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to send verification code email: " + e.getMessage());
        }
    }
}
