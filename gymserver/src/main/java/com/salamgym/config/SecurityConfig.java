package com.salamgym.config;

import com.salamgym.security.JwtAuthFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        // order and specificity matters: put open/public matchers first, then
        // authenticated, then role-required
        http
                .csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // public: auth endpoints + static resources
                        .requestMatchers("/auth/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/signup/request").permitAll() // Allow signup request creation only
                        .requestMatchers("/uploads/**", "/favicon.ico", "/error", "/webjars/**").permitAll()
                        .requestMatchers("/ws/**").permitAll() // Allow WebSocket endpoints
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // public GET endpoints for coaches (list, search, get by id)
                        .requestMatchers(HttpMethod.GET, "/coaches/**").permitAll()

                        // public GET endpoints for reviews
                        .requestMatchers(HttpMethod.GET, "/reviews/coach/**").permitAll()

                        // public GET endpoints for equipment and products
                        .requestMatchers(HttpMethod.GET, "/equipments/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/products/**").permitAll()

                        // public GET endpoints for announcements
                        .requestMatchers(HttpMethod.GET, "/announcements/**").permitAll()

                        // public POST endpoint for order creation
                        .requestMatchers(HttpMethod.POST, "/orders").permitAll()

                        // public GET endpoints for gyms
                        .requestMatchers(HttpMethod.GET, "/gyms/**").permitAll()

                        // allow authenticated users to GET/PUT client and coach by id and change
                        // password.
                        // Controller will enforce owner vs admin checks where necessary.
                        .requestMatchers(HttpMethod.GET, "/clients/*").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/clients/*").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/clients/*/password").authenticated()

                        .requestMatchers(HttpMethod.PUT, "/coaches/*").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/coaches/*/password").authenticated()
                        .requestMatchers(HttpMethod.GET, "/clients/me").authenticated()
                        .requestMatchers(HttpMethod.GET, "/coaches/me").authenticated()

                        // Admin-only actions (creation via /admins/** or POST/DELETE routes)
                        .requestMatchers("/admins/create").permitAll() // Allow admin creation for initial setup
                        .requestMatchers("/admins/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/clients").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/coaches").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/clients/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/coaches/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/clients").hasRole("ADMIN") // list clients only for admin

                        // everything else requires authentication
                        .anyRequest().authenticated());

        // place JWT filter before username/password auth filter
        http.addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:5173"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        configuration
                .setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept", "Origin", "X-Requested-With"));
        configuration.setExposedHeaders(List.of("Authorization"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
