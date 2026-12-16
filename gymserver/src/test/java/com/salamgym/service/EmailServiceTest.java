package com.salamgym.service;

import jakarta.mail.Multipart;
import jakarta.mail.Part;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.core.io.UrlResource;
import org.springframework.mail.MailAuthenticationException;
import org.springframework.mail.MailPreparationException;
import org.springframework.mail.javamail.JavaMailSender;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Properties;
import java.util.jar.JarEntry;
import java.util.jar.JarOutputStream;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class EmailServiceTest {
    @TempDir Path temporaryDirectory;

    @Test
    void readsUtf8TemplateFromInsideJar() throws Exception {
        Path jar = temporaryDirectory.resolve("templates.jar");
        String content = "<p>Bienvenue à Salam Gym, {firstName}</p>";
        try (JarOutputStream output = new JarOutputStream(Files.newOutputStream(jar))) {
            output.putNextEntry(new JarEntry("templates/welcome.html"));
            output.write(content.getBytes(StandardCharsets.UTF_8));
            output.closeEntry();
        }
        UrlResource resource = new UrlResource("jar:" + jar.toUri() + "!/templates/welcome.html");
        assertFalse(resource.isFile());
        assertEquals(content, EmailService.readTemplate(resource));
    }

    @Test
    void allWelcomeTemplatesProduceMessagesWithConfiguredSender() throws Exception {
        JavaMailSender sender = mock(JavaMailSender.class);
        when(sender.createMimeMessage()).thenAnswer(invocation -> new MimeMessage(Session.getInstance(new Properties())));
        EmailService service = new EmailService(sender, "gym@example.test");
        service.sendTemplateEmail("member@example.test", "Welcome", "Amine & Sara", "member@example.test", "temporary<&value");
        service.sendClientWelcomeEmail("member@example.test", "Amine & Sara", "member@example.test", "temporary<&value");
        service.sendCoachWelcomeEmail("member@example.test", "Amine & Sara", "member@example.test", "temporary<&value", 7L);
        var messages = org.mockito.ArgumentCaptor.forClass(MimeMessage.class);
        verify(sender, times(3)).send(messages.capture());
        for (MimeMessage message : messages.getAllValues()) {
            message.saveChanges();
            assertEquals("gym@example.test", message.getFrom()[0].toString());
            assertEquals("member@example.test", message.getAllRecipients()[0].toString());
            String html = htmlContent(message);
            assertTrue(html.contains("Amine &amp; Sara"));
            assertTrue(html.contains("temporary&lt;&amp;value"));
            assertFalse(html.contains("{password}"));
            assertTrue(html.contains("Salam Gym"));
        }
    }

    @Test
    void smtpFailureIsNotReportedAsSuccess() {
        JavaMailSender sender = mock(JavaMailSender.class);
        when(sender.createMimeMessage()).thenReturn(new MimeMessage(Session.getInstance(new Properties())));
        doThrow(new MailAuthenticationException("SMTP rejected authentication")).when(sender).send(any(MimeMessage.class));
        assertThrows(MailAuthenticationException.class,
                () -> new EmailService(sender, "gym@example.test").sendClientWelcomeEmail("member@example.test", "Amine", "member@example.test", "temporary"));
    }

    @Test
    void unconfiguredSenderFailsExplicitly() {
        JavaMailSender sender = mock(JavaMailSender.class);
        assertThrows(MailPreparationException.class,
                () -> new EmailService(sender, "").sendEmail("member@example.test", "Welcome", "Hello"));
        verifyNoInteractions(sender);
    }

    private String htmlContent(Part part) throws Exception {
        if (part.isMimeType("text/html")) return (String) part.getContent();
        if (part.getContent() instanceof Multipart multipart) {
            for (int i = 0; i < multipart.getCount(); i++) {
                String html = htmlContent(multipart.getBodyPart(i));
                if (!html.isEmpty()) return html;
            }
        }
        return "";
    }
}
