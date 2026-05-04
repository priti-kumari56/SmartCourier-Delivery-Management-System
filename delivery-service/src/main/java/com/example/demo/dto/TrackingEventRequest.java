package com.example.demo.dto;

public class TrackingEventRequest {
    private String trackingNumber;
    private Long deliveryId;
    private String status;
    private String location;
    private String description;

    public TrackingEventRequest() {}

    public TrackingEventRequest(String trackingNumber, Long deliveryId, String status, String location, String description) {
        this.trackingNumber = trackingNumber;
        this.deliveryId = deliveryId;
        this.status = status;
        this.location = location;
        this.description = description;
    }

    public String getTrackingNumber() {
        return trackingNumber;
    }

    public void setTrackingNumber(String trackingNumber) {
        this.trackingNumber = trackingNumber;
    }

    public Long getDeliveryId() {
        return deliveryId;
    }

    public void setDeliveryId(Long deliveryId) {
        this.deliveryId = deliveryId;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
