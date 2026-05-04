package com.example.demo.feign;

import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

@Component
public class DeliveryClientFallback implements DeliveryClient {

    @Override
    public List<DeliveryResponse> getAllDeliveries() {
        return Collections.emptyList();
    }

    @Override
    public DeliveryResponse getDeliveryById(Long id) {
        DeliveryResponse fallback = new DeliveryResponse();
        fallback.setId(null);
        fallback.setTrackingNumber("N/A");
        fallback.setStatus("UNAVAILABLE");
        fallback.setServiceType("UNKNOWN");
        fallback.setCharges(0.0);
        return fallback;
    }

    @Override
    public DeliveryResponse updateDeliveryStatus(Long id, String status) {
        DeliveryResponse fallback = new DeliveryResponse();
        fallback.setId(id);
        fallback.setStatus("UNAVAILABLE");
        fallback.setServiceType("UNKNOWN");
        fallback.setCharges(0.0);
        return fallback;
    }
}
