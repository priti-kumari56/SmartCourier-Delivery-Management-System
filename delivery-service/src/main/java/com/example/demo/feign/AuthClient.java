package com.example.demo.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "AUTH-SERVICE", fallback = AuthClientFallback.class)
public interface AuthClient {

    @GetMapping("/auth/users/{id}")
    AuthUserResponse getUserById(@PathVariable Long id);
}