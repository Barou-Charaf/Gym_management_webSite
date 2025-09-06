package com.salamgym.ws;

import com.salamgym.security.JwtUtil;
import org.springframework.lang.NonNull;
import org.springframework.web.socket.server.HandshakeInterceptor;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.http.server.ServletServerHttpRequest;

import java.util.Map;

public class AuthHandshakeInterceptor implements HandshakeInterceptor {

    private final JwtUtil jwtUtil;

    public AuthHandshakeInterceptor(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    public boolean beforeHandshake(@NonNull ServerHttpRequest request, @NonNull ServerHttpResponse response,
            @NonNull WebSocketHandler wsHandler, @NonNull Map<String, Object> attributes) {

        System.out.println("🔍 WebSocket handshake attempt from: " + request.getRemoteAddress());
        System.out.println("🔍 Request URI: " + request.getURI());

        if (request instanceof ServletServerHttpRequest servletRequest) {
            // First try to get token from query parameter (for SockJS compatibility)
            String token = servletRequest.getServletRequest().getParameter("token");
            System.out.println("🔍 Token from query parameter: " + (token != null ? "***" : "null"));

            // If no token in query parameter, try Authorization header
            if (token == null) {
                String authHeader = servletRequest.getServletRequest().getHeader("Authorization");
                System.out.println("🔍 Authorization header: " + (authHeader != null ? "Bearer ***" : "null"));

                if (authHeader != null && authHeader.startsWith("Bearer ")) {
                    token = authHeader.substring(7);
                }
            }

            if (token != null) {
                try {
                    if (jwtUtil.validateToken(token)) {
                        String username = jwtUtil.extractUsername(token);
                        System.out.println("✅ WebSocket handshake successful for user: " + username);
                        attributes.put("ws-username", username);
                        return true;
                    } else {
                        System.out.println("❌ WebSocket handshake failed: Invalid token");
                    }
                } catch (Exception ex) {
                    System.out.println("❌ WebSocket handshake failed: " + ex.getMessage());
                    return false;
                }
            } else {
                System.out.println(
                        "❌ WebSocket handshake failed: No token found in query parameter or Authorization header");
            }
        } else {
            System.out.println("❌ WebSocket handshake failed: Not a servlet request");
        }
        return false;
    }

    @Override
    public void afterHandshake(@NonNull ServerHttpRequest request, @NonNull ServerHttpResponse response,
            @NonNull WebSocketHandler wsHandler, Exception exception) {
        // nothing
    }
}