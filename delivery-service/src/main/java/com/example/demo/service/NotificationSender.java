package com.example.demo.service;

import com.example.demo.dto.DeliveryNotificationMessage;
import com.example.demo.entity.Delivery;
import com.example.demo.feign.AuthClient;
import com.example.demo.feign.AuthUserResponse;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class NotificationSender {

    @Autowired
    private AuthClient authClient;

    @Autowired
    private RabbitTemplate rabbitTemplate;

    @Async
    public void sendDeliveryNotification(Delivery delivery, String customerEmail, String customerName, String remarks) {
        try {
            // Use passed email and name to avoid context issues in async thread
            if (customerEmail != null && !customerEmail.trim().isEmpty() && 
                !"Not Found".equalsIgnoreCase(customerEmail) && 
                !"Unknown".equalsIgnoreCase(customerEmail) &&
                !"Email Unreachable".equalsIgnoreCase(customerEmail)) {
                
                DeliveryNotificationMessage msg = new DeliveryNotificationMessage();
                msg.setCustomerEmail(customerEmail);
                msg.setCustomerName(customerName != null ? customerName : "Customer");
                msg.setTrackingNumber(delivery.getTrackingNumber());
                msg.setStatus(delivery.getStatus().name());
                msg.setSenderAddress(delivery.getSenderAddress().getFullName() + ", " + delivery.getSenderAddress().getCity());
                msg.setReceiverAddress(delivery.getReceiverAddress().getFullName() + ", " + delivery.getReceiverAddress().getCity());
                msg.setRemarks(remarks);
                msg.setCharges(delivery.getCharges());
                msg.setScheduledPickup(delivery.getScheduledPickup() != null ? delivery.getScheduledPickup().toString() : null);
                
                rabbitTemplate.convertAndSend("notification.exchange", "notification.key", msg);
            } else {
                System.err.println("Skipping notification for tracking " + delivery.getTrackingNumber() + " due to invalid/missing email: " + customerEmail);
            }
        } catch (Exception e) {
            // Log error but do not crash the caller
            System.err.println("Failed to send notification via RabbitMQ: " + e.getMessage());
        }
    }
}
