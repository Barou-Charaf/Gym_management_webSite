package com.salamgym.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;

@Component
public class JwtUtil {

    @Value("${jwt.secret}")
    private String SECRET_KEY;

    private final long EXPIRATION_TIME = 1000L * 60 * 60 * 24; // 24 hours

    private Key getSigningKey() {
        // Keys.hmacShaKeyFor requires >= 32 bytes. If a short secret is provided, fail early.
        byte[] keyBytes = SECRET_KEY.getBytes();
        if (keyBytes.length < 32) {
            throw new IllegalStateException("JWT secret must be at least 32 bytes long. Current length: " + keyBytes.length);
        }
        return Keys.hmacShaKeyFor(keyBytes);
    }

    /**
     * Update the JWT secret key (for rotation)
     */
    public void updateSecret(String newSecret) {
        this.SECRET_KEY = newSecret;
    }

    public String generateToken(String username, String role) {
        // store role without ROLE_ prefix (simple)
        String bareRole = (role == null) ? "" : role.replace("ROLE_", "");
        return Jwts.builder()
                .setSubject(username)
                .claim("role", bareRole)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parserBuilder().setSigningKey(getSigningKey()).build().parseClaimsJws(token);
            return true;
        } catch (JwtException e) {
            return false;
        }
    }

    public String extractUsername(String token) {
        return Jwts.parserBuilder().setSigningKey(getSigningKey())
                .build().parseClaimsJws(token)
                .getBody().getSubject();
    }

    public String extractRole(String token) {
        Object r = Jwts.parserBuilder().setSigningKey(getSigningKey())
                .build().parseClaimsJws(token)
                .getBody().get("role");
        return r == null ? null : r.toString();
    }
}
