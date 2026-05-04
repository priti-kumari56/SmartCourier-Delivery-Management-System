package com.example.demo.controller;

import com.example.demo.dto.*;
import com.example.demo.entity.AdminDelivery;
import com.example.demo.feign.DeliveryResponse;
import com.example.demo.feign.TrackingEventResponse;
import com.example.demo.service.AdminService;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Admin Service", description = "Admin Dashboard and Reports APIs")
@RestController
@RequestMapping("/admin")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @PostMapping("/deliveries")
    public ResponseEntity<AdminDelivery> createDeliveryRecord(
            @Valid @RequestBody AdminDeliveryRequest request) {
        AdminDelivery delivery = adminService.createDeliveryRecord(request);
        return new ResponseEntity<>(delivery, HttpStatus.CREATED);
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardResponse> getDashboard() {
        DashboardResponse dashboard = adminService.getDashboard();
        return new ResponseEntity<>(dashboard, HttpStatus.OK);
    }

    @GetMapping("/deliveries")
    public ResponseEntity<List<AdminDelivery>> getAllDeliveries() {
        List<AdminDelivery> deliveries = adminService.getAllDeliveries();
        return new ResponseEntity<>(deliveries, HttpStatus.OK);
    }

    @GetMapping("/deliveries/{id}")
    public ResponseEntity<AdminDelivery> getDeliveryById(@PathVariable Long id) {
        AdminDelivery delivery = adminService.getDeliveryById(id);
        return new ResponseEntity<>(delivery, HttpStatus.OK);
    }

    @GetMapping("/deliveries/status/{status}")
    public ResponseEntity<List<AdminDelivery>> getDeliveriesByStatus(@PathVariable String status) {
        List<AdminDelivery> deliveries = adminService.getDeliveriesByStatus(status);
        return new ResponseEntity<>(deliveries, HttpStatus.OK);
    }

    @PutMapping("/deliveries/{id}/status")
    public ResponseEntity<AdminDelivery> updateDeliveryStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        AdminDelivery delivery = adminService.updateDeliveryStatus(id, status);
        return new ResponseEntity<>(delivery, HttpStatus.OK);
    }

    @PutMapping("/deliveries/{id}/resolve")
    public ResponseEntity<AdminDelivery> resolveException(
            @PathVariable Long id,
            @Valid @RequestBody ResolveExceptionRequest request) {
        AdminDelivery delivery = adminService.resolveException(id, request);
        return new ResponseEntity<>(delivery, HttpStatus.OK);
    }

    @PutMapping("/deliveries/{id}/flag")
    public ResponseEntity<AdminDelivery> flagException(
            @PathVariable Long id,
            @RequestParam String reason) {
        AdminDelivery delivery = adminService.flagException(id, reason);
        return new ResponseEntity<>(delivery, HttpStatus.OK);
    }

    @GetMapping("/reports")
    public ResponseEntity<ReportResponse> generateReport() {
        ReportResponse report = adminService.generateReport();
        return new ResponseEntity<>(report, HttpStatus.OK);
    }

    @DeleteMapping("/deliveries/{id}")
    public ResponseEntity<String> deleteDelivery(@PathVariable Long id) {
        adminService.deleteDelivery(id);
        return new ResponseEntity<>("Delivery deleted successfully", HttpStatus.OK);
    }

    @GetMapping("/feign/deliveries")
    public ResponseEntity<List<DeliveryResponse>> getAllDeliveriesFromMainService() {
        List<DeliveryResponse> deliveries = adminService.getAllDeliveriesFromMainService();
        return new ResponseEntity<>(deliveries, HttpStatus.OK);
    }

    @GetMapping("/feign/deliveries/{id}")
    public ResponseEntity<DeliveryResponse> getDeliveryFromMainService(@PathVariable Long id) {
        DeliveryResponse delivery = adminService.getDeliveryFromMainService(id);
        return new ResponseEntity<>(delivery, HttpStatus.OK);
    }

    @GetMapping("/feign/tracking/{trackingNumber}")
    public ResponseEntity<List<TrackingEventResponse>> getTrackingHistory(
            @PathVariable String trackingNumber) {
        List<TrackingEventResponse> events = adminService.getTrackingHistoryFromTrackingService(trackingNumber);
        return new ResponseEntity<>(events, HttpStatus.OK);
    }
}