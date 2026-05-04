package com.example.demo.config;

import feign.RequestInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Configuration
public class FeignConfig {

    @Value("${internal.api.key}")
    private String internalApiKey;

    @Bean
    public RequestInterceptor requestInterceptor() {
        return requestTemplate -> {
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();
                // JWT token ko incoming request se nikalna
                String token = request.getHeader("Authorization");
                if (token != null) {
                    // Aur outgoing Feign request mein attach kar dena
                    requestTemplate.header("Authorization", token);
                }
            }
            // Hamesha internal key attach karna taaki auth-service allow kare
            requestTemplate.header("X-Internal-Service-Key", internalApiKey);
        };
    }
}
