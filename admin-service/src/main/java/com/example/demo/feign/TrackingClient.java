package com.example.demo.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import java.util.List;

@FeignClient(name = "TRACKING-SERVICE", fallback = TrackingClientFallback.class)
public interface TrackingClient {

    @GetMapping("/tracking/{trackingNumber}")
    List<TrackingEventResponse> getTrackingHistory(@PathVariable String trackingNumber);
}