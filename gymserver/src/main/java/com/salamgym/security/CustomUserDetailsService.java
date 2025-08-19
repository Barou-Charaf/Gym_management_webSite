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
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        String dbPass = user.getPassword();
        if (dbPass == null || dbPass.isBlank()) {
            throw new UsernameNotFoundException("User has no password set");
        }

        String authority = "ROLE_" + user.getRole();
        return org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(dbPass)
                .authorities(authority)
                .build();
    }
}
