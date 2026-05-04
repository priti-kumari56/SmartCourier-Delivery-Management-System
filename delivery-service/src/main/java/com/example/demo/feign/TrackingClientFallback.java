package com.example.demo.feign;

import com.example.demo.dto.TrackingEventRequest;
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
        fallback.setDescription("Tracking service is currently down. Please try again later.");
        fallback.setEventTime(LocalDateTime.now());
        
        return Collections.singletonList(fallback);
    }

    @Override
    public void addTrackingEvent(TrackingEventRequest request) {
        // Fallback: log or ignore
        System.err.println("Fallback: Tracking Service is down, cannot add event for " + request.getTrackingNumber());
    }
}