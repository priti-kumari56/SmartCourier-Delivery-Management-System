package com.example.demo.service;

import com.example.demo.dto.DeliveryNotificationMessage;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class NotificationConsumer {

    @Autowired
    private JavaMailSender mailSender;

    @RabbitListener(queues = "notification.queue")
    public void receiveNotification(DeliveryNotificationMessage message) {
        if (message.getCustomerEmail() == null || message.getCustomerEmail().isEmpty()) {
            return;
        }

        String status = message.getStatus() != null ? message.getStatus().toUpperCase() : "";

        // Depending on your actual delivery creation default status (e.g BOOKED, PENDING)
        if ("BOOKED".equals(status) || "PENDING".equals(status) || "CREATED".equals(status)) {
            sendBookingEmail(message);
        } else {
            sendStatusUpdateEmail(message);
        }
    }

    private void sendBookingEmail(DeliveryNotificationMessage message) {
        SimpleMailMessage mailMessage = new SimpleMailMessage();
        mailMessage.setTo(message.getCustomerEmail());
        mailMessage.setSubject("SmartCourier - Delivery Booked Successfully! 🎉");

        String body = String.format("Dear %s,\n\n" +
                        "Your delivery has been booked successfully!\n\n" +
                        "Tracking Number: %s\n" +
                        "Status: %s\n" +
                        "Pickup From: %s\n" +
                        "Deliver To: %s\n" +
                        "Charges: ₹%.2f\n" +
                        "Scheduled Pickup: %s\n" +
                        "Remarks: %s\n\n" +
                        "Thank you for using SmartCourier!\nTeam SmartCourier",
                message.getCustomerName(),
                message.getTrackingNumber(),
                message.getStatus(),
                message.getSenderAddress(),
                message.getReceiverAddress(),
                message.getCharges() != null ? message.getCharges() : 0.0,
                message.getScheduledPickup() != null ? message.getScheduledPickup() : "Not scheduled yet",
                message.getRemarks() != null ? message.getRemarks() : "Your package is being processed and will be picked up soon."
        );

        mailMessage.setText(body);
        try {
            mailSender.send(mailMessage);
        } catch (Exception e) {
            System.err.println("Email failed: " + e.getMessage());
        }
    }

    private void sendStatusUpdateEmail(DeliveryNotificationMessage message) {
        SimpleMailMessage mailMessage = new SimpleMailMessage();
        mailMessage.setTo(message.getCustomerEmail());
        mailMessage.setSubject("SmartCourier - Delivery Status Updated 📦");

        String body = String.format("Dear %s,\n\n" +
                        "Your delivery status has been updated!\n\n" +
                        "Tracking Number: %s\n" +
                        "Current Status: %s\n" +
                        "Sender Address: %s\n" +
                        "Receiver Address: %s\n" +
                        "Remarks: %s\n\n" +
                        "Thank you for using SmartCourier!\nTeam SmartCourier",
                message.getCustomerName(),
                message.getTrackingNumber(),
                message.getStatus(),
                message.getSenderAddress(),
                message.getReceiverAddress(),
                message.getRemarks() != null ? message.getRemarks() : "Status updated successfully."
        );

        mailMessage.setText(body);
        try {
            mailSender.send(mailMessage);
        } catch (Exception e) {
            System.err.println("Email failed: " + e.getMessage());
        }
    }
}
