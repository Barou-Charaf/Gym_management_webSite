package com.salamgym.scheduler;

import com.salamgym.entity.Client;
import com.salamgym.repository.ClientRepository;
import com.salamgym.service.NotificationService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;
import java.util.logging.Logger;

@Component
public class MembershipExpiryScheduler {

    private static final Logger logger = Logger.getLogger(MembershipExpiryScheduler.class.getName());

    private final ClientRepository clientRepository;
    private final NotificationService notificationService;

    public MembershipExpiryScheduler(ClientRepository clientRepository,
                                     NotificationService notificationService) {
        this.clientRepository = clientRepository;
        this.notificationService = notificationService;
    }

    // Runs every day at 08:00
    @Scheduled(cron = "0 0 8 * * *")
    public void checkExpirations() {
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        List<Client> clients = clientRepository.findAll();
        for (Client c : clients) {
            try {
                if (c.getMembership() != null && c.getMembership().getEndDate() != null) {
                    if (tomorrow.equals(c.getMembership().getEndDate())) {
                        String title = "Membership expiring soon";
                        String body = "Hello " + c.getFirstName() + ", your membership expires on " + c.getMembership().getEndDate() + ".";

                        // notify the client (email + in-app)
                        notificationService.createAndSendToUser(c.getEmail(), title, body, true);

                        // notify admins in-app only
                        String adminTitle = "Membership expiration reminder";
                        String adminBody = "Client " + c.getFirstName() + " " + c.getLastName() + " membership expires on " + c.getMembership().getEndDate();
                        notificationService.createAndSendToAdmins(adminTitle, adminBody);

                        logger.info("Sent membership expiry notifications for client " + c.getEmail());
                    }
                }
            } catch (Exception ex) {
                logger.warning("Error checking membership expiry for client id=" + (c.getId()) + " : " + ex.getMessage());
            }
        }
    }
}
