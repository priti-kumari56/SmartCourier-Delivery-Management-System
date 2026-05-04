package com.example.demo.feign;

import com.example.demo.dto.AddressDto;
import com.example.demo.dto.PackageDto;
import java.time.LocalDateTime;
import java.util.List;

public class DeliveryResponse {
    private Long id;
    private String trackingNumber;
    private Long customerId;
    private String customerEmail;
    private String status;
    private String serviceType;
    private AddressDto senderAddress;
    private AddressDto receiverAddress;
    private PackageDto packageDetails;
    private Double charges;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime scheduledPickup;
    private List<TrackingEventResponse> trackingHistory;

    public DeliveryResponse() {}

    public DeliveryResponse(Long id, String trackingNumber, Long customerId, String customerEmail, String status, String serviceType, AddressDto senderAddress, AddressDto receiverAddress, PackageDto packageDetails, Double charges, LocalDateTime createdAt, LocalDateTime updatedAt, LocalDateTime scheduledPickup, List<TrackingEventResponse> trackingHistory) {
        this.id = id;
        this.trackingNumber = trackingNumber;
        this.customerId = customerId;
        this.customerEmail = customerEmail;
        this.status = status;
        this.serviceType = serviceType;
        this.senderAddress = senderAddress;
        this.receiverAddress = receiverAddress;
        this.packageDetails = packageDetails;
        this.charges = charges;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.scheduledPickup = scheduledPickup;
        this.trackingHistory = trackingHistory;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTrackingNumber() {
        return trackingNumber;
    }

    public void setTrackingNumber(String trackingNumber) {
        this.trackingNumber = trackingNumber;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public void setCustomerEmail(String customerEmail) {
        this.customerEmail = customerEmail;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getServiceType() {
        return serviceType;
    }

    public void setServiceType(String serviceType) {
        this.serviceType = serviceType;
    }

    public AddressDto getSenderAddress() {
        return senderAddress;
    }

    public void setSenderAddress(AddressDto senderAddress) {
        this.senderAddress = senderAddress;
    }

    public AddressDto getReceiverAddress() {
        return receiverAddress;
    }

    public void setReceiverAddress(AddressDto receiverAddress) {
        this.receiverAddress = receiverAddress;
    }

    public PackageDto getPackageDetails() {
        return packageDetails;
    }

    public void setPackageDetails(PackageDto packageDetails) {
        this.packageDetails = packageDetails;
    }

    public Double getCharges() {
        return charges;
    }

    public void setCharges(Double charges) {
        this.charges = charges;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public LocalDateTime getScheduledPickup() {
        return scheduledPickup;
    }

    public void setScheduledPickup(LocalDateTime scheduledPickup) {
        this.scheduledPickup = scheduledPickup;
    }

    public List<TrackingEventResponse> getTrackingHistory() {
        return trackingHistory;
    }

    public void setTrackingHistory(List<TrackingEventResponse> trackingHistory) {
        this.trackingHistory = trackingHistory;
    }
}