package com.example.demo.entity;

import com.example.demo.enums.DeliveryStatus;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "admin_deliveries")
public class AdminDelivery {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String trackingNumber;
    private Long customerId;
    private String customerEmail;
    private String serviceType;

    @Enumerated(EnumType.STRING)
    private DeliveryStatus status;

    private String senderCity;
    private String receiverCity;
    private Double charges;
    private String exceptionReason;
    private String resolvedNote;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.status == null) {
            this.status = DeliveryStatus.DRAFT;
        }
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public AdminDelivery() {}

    public Long getId() {
        return id;
    }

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

    public DeliveryStatus getStatus() {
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

    public String getExceptionReason() {
        return exceptionReason;
    }

    public String getResolvedNote() {
        return resolvedNote;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setId(Long id) {
        this.id = id;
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

    public void setStatus(DeliveryStatus status) {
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

    public void setExceptionReason(String exceptionReason) {
        this.exceptionReason = exceptionReason;
    }

    public void setResolvedNote(String resolvedNote) {
        this.resolvedNote = resolvedNote;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}