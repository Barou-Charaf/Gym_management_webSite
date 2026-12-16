package com.salamgym.config;

import com.salamgym.entity.Admin;
import com.salamgym.repository.AdminRepository;
import com.salamgym.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminBootstrap implements CommandLineRunner {
    private final AdminRepository admins;
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final String email;
    private final String password;

    public AdminBootstrap(AdminRepository admins, UserRepository users, PasswordEncoder encoder,
            @Value("${app.admin.email:}") String email,
            @Value("${app.admin.password:}") String password) {
        this.admins = admins;
        this.users = users;
        this.encoder = encoder;
        this.email = email.trim();
        this.password = password;
    }

    @Override
    public void run(String... args) {
        // Optional first-run setup; never reset an existing administrator.
        if (admins.count() > 0 || (email.isBlank() && password.isBlank())) return;
        if (!email.contains("@") || password.length() < 12) {
            throw new IllegalStateException("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) for initial admin setup.");
        }
        if (users.findByEmail(email).isPresent()) {
            throw new IllegalStateException("The initial administrator email is already assigned to another user.");
        }
        Admin admin = new Admin();
        admin.setEmail(email);
        admin.setPassword(encoder.encode(password));
        admin.setFirstName("Gym");
        admin.setLastName("Admin");
        admin.setHiddenAdmin(true);
        admins.save(admin);
    }
}
