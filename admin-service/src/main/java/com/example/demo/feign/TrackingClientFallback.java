package com.example.demo.feign;

import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

@Component
public class TrackingClientFallback implements TrackingClient {

    @Override
    public List<TrackingEventResponse> getTrackingHistory(String trackingNumber) {
        TrackingEventResponse fallback = new TrackingEventResponse();
        fallback.setId(null);
        fallback.setTrackingNumber(trackingNumber);
        fallback.setDeliveryId(null);
        fallback.setStatus("UNAVAILABLE");
        fallback.setLocation("Unknown");
        fallback.setDescription("Tracking service is currently unavailable. Please try again later.");
        fallback.setEventTime(LocalDateTime.now());
        return Collections.singletonList(fallback);
    }
}
