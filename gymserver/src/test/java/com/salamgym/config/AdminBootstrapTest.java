package com.salamgym.config;

import com.salamgym.entity.Admin;
import com.salamgym.entity.Coach;
import com.salamgym.repository.AdminRepository;
import com.salamgym.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import java.util.Optional;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AdminBootstrapTest {
    private final AdminRepository admins = mock(AdminRepository.class);
    private final UserRepository users = mock(UserRepository.class);
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private final String password = UUID.randomUUID().toString();

    @Test
    void createsFirstAdminWithEncodedPassword() {
        when(users.findByEmail("admin@example.test")).thenReturn(Optional.empty());
        new AdminBootstrap(admins, users, encoder, " admin@example.test ", password).run();
        ArgumentCaptor<Admin> saved = ArgumentCaptor.forClass(Admin.class);
        verify(admins).save(saved.capture());
        assertEquals("admin@example.test", saved.getValue().getEmail());
        assertEquals("ADMIN", saved.getValue().getRole());
        assertTrue(encoder.matches(password, saved.getValue().getPassword()));
    }

    @Test
    void neverOverwritesExistingAdmin() {
        when(admins.count()).thenReturn(1L);
        new AdminBootstrap(admins, users, encoder, "admin@example.test", password).run();
        verify(admins, never()).save(any());
        verifyNoInteractions(users);
    }

    @Test
    void optionalSetupDoesNothingWithoutCredentials() {
        new AdminBootstrap(admins, users, encoder, "", "").run();
        verify(admins, never()).save(any());
    }

    @Test
    void rejectsIncompleteSetup() {
        assertThrows(IllegalStateException.class,
                () -> new AdminBootstrap(admins, users, encoder, "admin@example.test", "").run());
        verify(admins, never()).save(any());
    }

    @Test
    void identifiesShortPasswordWithoutExposingIt() {
        String shortPassword = UUID.randomUUID().toString().substring(0, 9);
        IllegalStateException error = assertThrows(IllegalStateException.class,
                () -> new AdminBootstrap(admins, users, encoder, "admin@example.test", shortPassword).run());
        assertTrue(error.getMessage().contains("ADMIN_PASSWORD must contain at least 12 characters"));
        assertFalse(error.getMessage().contains(shortPassword));
        verify(admins, never()).save(any());
    }

    @Test
    void identifiesInvalidEmailSeparately() {
        IllegalStateException error = assertThrows(IllegalStateException.class,
                () -> new AdminBootstrap(admins, users, encoder, "invalid", password).run());
        assertTrue(error.getMessage().contains("ADMIN_EMAIL"));
        assertFalse(error.getMessage().contains(password));
        verify(admins, never()).save(any());
    }

    @Test
    void neverPromotesAnExistingNonAdminAccount() {
        when(users.findByEmail("admin@example.test")).thenReturn(Optional.of(new Coach()));
        assertThrows(IllegalStateException.class,
                () -> new AdminBootstrap(admins, users, encoder, "admin@example.test", password).run());
        verify(admins, never()).save(any());
    }
}
