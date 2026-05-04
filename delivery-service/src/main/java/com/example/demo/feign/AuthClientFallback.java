package com.example.demo.feign;

import org.springframework.stereotype.Component;

@Component
public class AuthClientFallback implements AuthClient {

    @Override
    public AuthUserResponse getUserById(Long id) {
        AuthUserResponse fallback = new AuthUserResponse();
        fallback.setId(null);
        fallback.setEmail("Email Unreachable");
        fallback.setFullName("Auth Service Unavailable");
        fallback.setRole("UNKNOWN");
        return fallback;
    }
}
