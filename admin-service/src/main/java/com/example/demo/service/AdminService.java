package com.example.demo.service;

import com.example.demo.dto.*;
import com.example.demo.entity.AdminDelivery;
import com.example.demo.enums.DeliveryStatus;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.AdminDeliveryRepository;
import com.example.demo.feign.DeliveryClient;
import com.example.demo.feign.DeliveryResponse;
import com.example.demo.feign.TrackingClient;
import com.example.demo.feign.TrackingEventResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdminService {

    @Autowired
    private AdminDeliveryRepository adminDeliveryRepository;

    @Autowired
    private DeliveryClient deliveryClient;

    @Autowired
    private TrackingClient trackingClient;

    public AdminDelivery createDeliveryRecord(AdminDeliveryRequest request) {
        AdminDelivery delivery = new AdminDelivery();
        delivery.setTrackingNumber(request.getTrackingNumber());
        delivery.setCustomerId(request.getCustomerId());
        delivery.setCustomerEmail(request.getCustomerEmail());
        delivery.setServiceType(request.getServiceType());
        delivery.setStatus(DeliveryStatus.valueOf(request.getStatus().toUpperCase().trim()));
        delivery.setSenderCity(request.getSenderCity());
        delivery.setReceiverCity(request.getReceiverCity());
        delivery.setCharges(request.getCharges());
        return adminDeliveryRepository.save(delivery);
    }

    public DashboardResponse getDashboard() {
        List<DeliveryResponse> all = deliveryClient.getAllDeliveries();
        
        Long total = (long) all.size();
        Long delivered = all.stream().filter(d -> "DELIVERED".equalsIgnoreCase(d.getStatus())).count();
        Long inTransit = all.stream().filter(d -> "IN_TRANSIT".equalsIgnoreCase(d.getStatus())).count();
        Long booked = all.stream().filter(d -> "BOOKED".equalsIgnoreCase(d.getStatus())).count();
        Long delayed = all.stream().filter(d -> "DELAYED".equalsIgnoreCase(d.getStatus())).count();
        Long failed = all.stream().filter(d -> "FAILED".equalsIgnoreCase(d.getStatus())).count();
        
        Double revenue = all.stream()
                .filter(d -> d.getCharges() != null)
                .mapToDouble(DeliveryResponse::getCharges)
                .sum();
                
        return new DashboardResponse(total, delivered, inTransit, booked, delayed, failed, revenue);
    }

    public List<AdminDelivery> getAllDeliveries() {
        return adminDeliveryRepository.findAll();
    }

    public AdminDelivery getDeliveryById(Long id) {
        return adminDeliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery not found with id: " + id));
    }

    public List<AdminDelivery> getDeliveriesByStatus(String status) {
        try {
            return adminDeliveryRepository.findByStatus(DeliveryStatus.valueOf(status.toUpperCase().trim()));
        } catch (Exception e) {
            return adminDeliveryRepository.findAll();
        }
    }

    public AdminDelivery updateDeliveryStatus(Long id, String status) {
        AdminDelivery delivery = adminDeliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery not found with id: " + id));
        delivery.setStatus(DeliveryStatus.valueOf(status.toUpperCase().trim()));
        return adminDeliveryRepository.save(delivery);
    }

    public AdminDelivery resolveException(Long id, ResolveExceptionRequest request) {
        AdminDelivery delivery = adminDeliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery not found with id: " + id));
        delivery.setResolvedNote(request.getResolvedNote());
        delivery.setStatus(DeliveryStatus.valueOf(request.getNewStatus()));
        return adminDeliveryRepository.save(delivery);
    }

    public AdminDelivery flagException(Long id, String reason) {
        AdminDelivery delivery = adminDeliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery not found with id: " + id));
        delivery.setExceptionReason(reason);
        delivery.setStatus(DeliveryStatus.DELAYED);
        return adminDeliveryRepository.save(delivery);
    }

    public ReportResponse generateReport() {
        List<DeliveryResponse> all = deliveryClient.getAllDeliveries();
        
        Long total = (long) all.size();
        Double revenue = all.stream()
                .filter(d -> d.getCharges() != null)
                .mapToDouble(DeliveryResponse::getCharges)
                .sum();
                
        Map<String, Long> byStatus = all.stream()
                .filter(d -> d.getStatus() != null)
                .collect(Collectors.groupingBy(
                        DeliveryResponse::getStatus, Collectors.counting()));
                        
        Map<String, Long> byServiceType = all.stream()
                .filter(d -> d.getServiceType() != null)
                .collect(Collectors.groupingBy(
                        DeliveryResponse::getServiceType, Collectors.counting()));
                        
        Map<String, Long> byCity = all.stream()
                .filter(d -> d.getReceiverAddress() != null && d.getReceiverAddress().getCity() != null)
                .collect(Collectors.groupingBy(
                        d -> d.getReceiverAddress().getCity(), Collectors.counting()));
                        
        ReportResponse report = new ReportResponse();
        report.setTotalDeliveries(total);
        report.setTotalRevenue(revenue);
        report.setDeliveriesByStatus(byStatus);
        report.setDeliveriesByServiceType(byServiceType);
        report.setDeliveriesByCity(byCity);
        return report;
    }

    public void deleteDelivery(Long id) {
        adminDeliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery not found with id: " + id));
        adminDeliveryRepository.deleteById(id);
    }

    public List<DeliveryResponse> getAllDeliveriesFromMainService() {
        return deliveryClient.getAllDeliveries();
    }

    public DeliveryResponse getDeliveryFromMainService(Long id) {
        return deliveryClient.getDeliveryById(id);
    }

    public DeliveryResponse updateDeliveryStatusFromMainService(Long id, String status) {
        return deliveryClient.updateDeliveryStatus(id, status);
    }

    public List<TrackingEventResponse> getTrackingHistoryFromTrackingService(String trackingNumber) {
        try {
            return trackingClient.getTrackingHistory(trackingNumber);
        } catch (Exception e) {
            throw new ResourceNotFoundException("Tracking history not found for: " + trackingNumber);
        }
    }
}