package com.salamgym.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;

@Configuration
public class EmailConfig {

    @Value("${spring.mail.host:smtp.gmail.com}")
    private String host;

    @Value("${spring.mail.port:587}")
    private int port;

    @Value("${spring.mail.username:}")
    private String username;

    @Value("${spring.mail.password:}")
    private String password;

    @Bean
    public JavaMailSender javaMailSender() {
        JavaMailSenderImpl mailSender = new JavaMailSenderImpl();
        mailSender.setHost(host);
        mailSender.setPort(port);
        mailSender.setUsername(username);
        mailSender.setPassword(password);

        // Set properties
        java.util.Properties props = mailSender.getJavaMailProperties();
        props.put("mail.transport.protocol", "smtp");
        props.put("mail.smtp.auth", "true");
        props.put("mail.smtp.starttls.enable", "true");
        props.put("mail.smtp.ssl.trust", host);
        props.put("mail.smtp.connectiontimeout", "10000");
        props.put("mail.smtp.timeout", "10000");
        props.put("mail.smtp.writetimeout", "10000");

        // Check if email is properly configured
        if (username == null || username.trim().isEmpty() ||
                password == null || password.trim().isEmpty()) {
            System.err.println("WARNING: Email configuration is incomplete!");
            System.err.println("Please set SPRING_MAIL_USERNAME and SPRING_MAIL_PASSWORD environment variables");
            System.err.println("or update application.properties with your email credentials");
            System.err.println("Current username: " + (username != null ? username : "null"));
            System.err.println("Current password: " + (password != null ? "***" : "null"));
        } else {
            System.out.println("Email configuration loaded successfully");
            System.out.println("SMTP Host: " + host);
            System.out.println("SMTP Port: " + port);
            System.out.println("Username: " + username);
        }

        return mailSender;
    }
}





