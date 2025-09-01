package com.salamgym.security;

import com.salamgym.repository.UserRepository;
import com.salamgym.entity.User;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        System.out.println("=== CustomUserDetailsService.loadUserByUsername ===");
        System.out.println("Looking for user with email: " + email);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> {
                    System.out.println("User not found in database for email: " + email);
                    return new UsernameNotFoundException("User not found");
                });

        System.out.println("User found in database:");
        System.out.println("  - ID: " + user.getId());
        System.out.println("  - Email: " + user.getEmail());
        System.out.println("  - First Name: " + user.getFirstName());
        System.out.println("  - Last Name: " + user.getLastName());
        System.out.println("  - Role: " + user.getRole());
        System.out.println("  - Password: " + (user.getPassword() != null
                ? user.getPassword().substring(0, Math.min(20, user.getPassword().length())) + "..."
                : "null"));

        String dbPass = user.getPassword();
        if (dbPass == null || dbPass.isBlank()) {
            System.out.println("ERROR: User has no password set!");
            throw new UsernameNotFoundException("User has no password set");
        }

        String authority = "ROLE_" + user.getRole();
        System.out.println("Creating UserDetails with authority: " + authority);

        UserDetails userDetails = org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(dbPass)
                .authorities(authority)
                .build();

        System.out.println("UserDetails created successfully");
        return userDetails;
    }
}
