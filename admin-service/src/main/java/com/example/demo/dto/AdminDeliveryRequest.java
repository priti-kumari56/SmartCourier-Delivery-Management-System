package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class AdminDeliveryRequest {

    @NotBlank
    private String trackingNumber;

    @NotNull
    private Long customerId;

    private String customerEmail;

    @NotBlank
    private String serviceType;

    @NotBlank
    private String status;

    private String senderCity;
    private String receiverCity;
    private Double charges;

    public AdminDeliveryRequest() {}

    public String getTrackingNumber() {
        return trackingNumber;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public String getServiceType() {
        return serviceType;
    }

    public String getStatus() {
        return status;
    }

    public String getSenderCity() {
        return senderCity;
    }

    public String getReceiverCity() {
        return receiverCity;
    }

    public Double getCharges() {
        return charges;
    }

    public void setTrackingNumber(String trackingNumber) {
        this.trackingNumber = trackingNumber;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public void setCustomerEmail(String customerEmail) {
        this.customerEmail = customerEmail;
    }

    public void setServiceType(String serviceType) {
        this.serviceType = serviceType;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setSenderCity(String senderCity) {
        this.senderCity = senderCity;
    }

    public void setReceiverCity(String receiverCity) {
        this.receiverCity = receiverCity;
    }

    public void setCharges(Double charges) {
        this.charges = charges;
    }
}