package com.example.demo.feign;

import com.example.demo.dto.TrackingEventRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import java.util.List;

@FeignClient(name = "TRACKING-SERVICE", fallback = TrackingClientFallback.class)
public interface TrackingClient {
    
    @GetMapping("/tracking/{trackingNumber}")
    List<TrackingEventResponse> getTrackingHistory(@PathVariable String trackingNumber);

    @PostMapping("/tracking/event")
    void addTrackingEvent(@RequestBody TrackingEventRequest request);
}