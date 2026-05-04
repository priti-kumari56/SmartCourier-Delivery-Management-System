package com.example.demo.dto;

public class DeliveryNotificationMessage {
    
    private String customerEmail;
    private String customerName;
    private String trackingNumber;
    private String status;
    private String senderAddress;
    private String receiverAddress;
    private String remarks;
    private Double charges;
    private String scheduledPickup;

    public DeliveryNotificationMessage() {}

    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getTrackingNumber() { return trackingNumber; }
    public void setTrackingNumber(String trackingNumber) { this.trackingNumber = trackingNumber; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getSenderAddress() { return senderAddress; }
    public void setSenderAddress(String senderAddress) { this.senderAddress = senderAddress; }

    public String getReceiverAddress() { return receiverAddress; }
    public void setReceiverAddress(String receiverAddress) { this.receiverAddress = receiverAddress; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }

    public Double getCharges() { return charges; }
    public void setCharges(Double charges) { this.charges = charges; }

    public String getScheduledPickup() { return scheduledPickup; }
    public void setScheduledPickup(String scheduledPickup) { this.scheduledPickup = scheduledPickup; }
}
