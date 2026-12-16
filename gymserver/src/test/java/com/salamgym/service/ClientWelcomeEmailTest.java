package com.salamgym.service;

import com.salamgym.entity.Client;
import com.salamgym.entity.Membership;
import com.salamgym.repository.ClientRepository;
import com.salamgym.repository.MembershipRepository;
import org.junit.jupiter.api.Test;
import org.springframework.mail.MailSendException;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ClientWelcomeEmailTest {
    private final ClientRepository clients = mock(ClientRepository.class);
    private final MembershipRepository memberships = mock(MembershipRepository.class);
    private final EmailService emails = mock(EmailService.class);

    private ClientService service() {
        when(clients.save(any(Client.class))).thenAnswer(invocation -> {
            Client client = invocation.getArgument(0);
            client.setId(42L);
            return client;
        });
        when(memberships.save(any(Membership.class))).thenAnswer(invocation -> invocation.getArgument(0));
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(encoder.encode(anyString())).thenReturn("encoded-password");
        return new ClientService(clients, memberships, null, null, null, encoder, emails,
                mock(EmailValidationService.class), null, null, null, null, null);
    }

    private Client member() {
        Client member = new Client();
        member.setFirstName("Amine");
        member.setEmail("member@example.test");
        return member;
    }

    @Test
    void reportsSuccessfulDeliveryAfterSendingGeneratedCredentials() {
        Client saved = service().createClient(member(), null);
        assertEquals(Boolean.TRUE, saved.getWelcomeEmailSent());
        verify(emails).sendClientWelcomeEmail(eq(saved.getEmail()), eq("Amine"), eq(saved.getEmail()),
                argThat(raw -> raw != null && !raw.isBlank() && !raw.equals(saved.getPassword())));
    }

    @Test
    void retainsCreatedMemberAndReportsMailFailure() {
        doThrow(new MailSendException("SMTP unavailable")).when(emails).sendClientWelcomeEmail(anyString(), anyString(), anyString(), anyString());
        Client saved = service().createClient(member(), null);
        assertEquals(42L, saved.getId());
        assertNotNull(saved.getMembership());
        assertEquals(Boolean.FALSE, saved.getWelcomeEmailSent());
        verify(clients, times(2)).save(saved);
    }
}
