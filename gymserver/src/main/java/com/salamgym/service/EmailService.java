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
            helper.setText(htmlContent, true); // true = HTML

            mailSender.send(message);
        } catch (MessagingException e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to send email: " + e.getMessage());
        }
    }

    public void sendTemplateEmail(String to, String subject, String firstName, String email, String password) {
        try {
            // Load HTML template
            String templatePath = new ClassPathResource("templates/welcome-email.html").getFile().getPath();
            String htmlContent = new String(Files.readAllBytes(Paths.get(templatePath)));

            // Replace placeholders
            htmlContent = htmlContent.replace("{firstName}", firstName)
                                     .replace("{email}", email)
                                     .replace("{password}", password);

            sendEmail(to, subject, htmlContent);

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to send template email: " + e.getMessage());
        }
    }
}
