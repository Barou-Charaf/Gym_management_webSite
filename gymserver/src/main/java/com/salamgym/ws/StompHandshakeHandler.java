package com.salamgym.ws;

import org.springframework.web.socket.server.support.DefaultHandshakeHandler;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.http.server.ServerHttpRequest;

import java.security.Principal;
import java.util.Map;

public class StompHandshakeHandler extends DefaultHandshakeHandler {
    @Override
    protected Principal determineUser(ServerHttpRequest request, WebSocketHandler wsHandler, Map<String, Object> attributes) {
        Object u = attributes.get("ws-username");
        if (u instanceof String) {
            return new StompPrincipal((String) u);
        }
        return super.determineUser(request, wsHandler, attributes);
    }
}