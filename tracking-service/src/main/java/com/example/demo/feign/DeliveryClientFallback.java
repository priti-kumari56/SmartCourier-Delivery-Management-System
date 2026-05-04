package com.example.demo.feign;

import org.springframework.stereotype.Component;

@Component
public class DeliveryClientFallback implements DeliveryClient {

    @Override
    public DeliveryExistResponse getDeliveryById(Long id) {
        DeliveryExistResponse fallback = new DeliveryExistResponse();
        fallback.setId(null);
        fallback.setTrackingNumber("N/A");
        fallback.setCustomerId(null);
        fallback.setStatus("UNAVAILABLE");
        fallback.setServiceType("UNKNOWN");
        fallback.setCharges(0.0);
        return fallback;
    }
}
