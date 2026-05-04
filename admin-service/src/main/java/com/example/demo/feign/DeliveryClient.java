package com.example.demo.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import java.util.List;

@FeignClient(name = "DELIVERY-SERVICE", fallback = DeliveryClientFallback.class)
public interface DeliveryClient {

    @GetMapping("/delivery")
    List<DeliveryResponse> getAllDeliveries();

    @GetMapping("/delivery/{id}")
    DeliveryResponse getDeliveryById(@PathVariable Long id);

    @PutMapping("/delivery/{id}/status")
    DeliveryResponse updateDeliveryStatus(
            @PathVariable Long id,
            @RequestParam String status);
}