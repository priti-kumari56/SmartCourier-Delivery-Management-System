package com.example.demo.service;

import com.example.demo.dto.AdminDeliveryRequest;
import com.example.demo.dto.DashboardResponse;
import com.example.demo.dto.ReportResponse;
import com.example.demo.dto.ResolveExceptionRequest;
import com.example.demo.entity.AdminDelivery;
import com.example.demo.enums.DeliveryStatus;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.feign.DeliveryClient;
import com.example.demo.feign.DeliveryResponse;
import com.example.demo.feign.TrackingClient;
import com.example.demo.feign.TrackingEventResponse;
import com.example.demo.repository.AdminDeliveryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock
    private AdminDeliveryRepository adminDeliveryRepository;

    @Mock
    private DeliveryClient deliveryClient;

    @Mock
    private TrackingClient trackingClient;

    @InjectMocks
    private AdminService adminService;

    private AdminDelivery sampleDelivery;
    private AdminDeliveryRequest sampleRequest;

    @BeforeEach
    void setUp() {
        sampleDelivery = new AdminDelivery();
        sampleDelivery.setId(1L);
        sampleDelivery.setTrackingNumber("TRK001");
        sampleDelivery.setCustomerId(10L);
        sampleDelivery.setCustomerEmail("test@example.com");
        sampleDelivery.setServiceType("STANDARD");
        sampleDelivery.setStatus(DeliveryStatus.BOOKED);
        sampleDelivery.setSenderCity("Delhi");
        sampleDelivery.setReceiverCity("Mumbai");
        sampleDelivery.setCharges(200.0);

        sampleRequest = new AdminDeliveryRequest();
        sampleRequest.setTrackingNumber("TRK001");
        sampleRequest.setCustomerId(10L);
        sampleRequest.setCustomerEmail("test@example.com");
        sampleRequest.setServiceType("STANDARD");
        sampleRequest.setStatus("BOOKED");
        sampleRequest.setSenderCity("Delhi");
        sampleRequest.setReceiverCity("Mumbai");
        sampleRequest.setCharges(200.0);
    }

    @Test
    void createDeliveryRecord_Success() {
        when(adminDeliveryRepository.save(any(AdminDelivery.class))).thenReturn(sampleDelivery);

        AdminDelivery result = adminService.createDeliveryRecord(sampleRequest);

        assertNotNull(result);
        assertEquals("TRK001", result.getTrackingNumber());
        assertEquals(DeliveryStatus.BOOKED, result.getStatus());
        verify(adminDeliveryRepository, times(1)).save(any(AdminDelivery.class));
    }

    @Test
    void getDashboard_ReturnsDashboardResponse() {
        AdminDelivery d1 = new AdminDelivery();
        d1.setCharges(100.0);
        AdminDelivery d2 = new AdminDelivery();
        d2.setCharges(200.0);

        when(adminDeliveryRepository.count()).thenReturn(2L);
        when(adminDeliveryRepository.countByStatus(DeliveryStatus.DELIVERED)).thenReturn(1L);
        when(adminDeliveryRepository.countByStatus(DeliveryStatus.IN_TRANSIT)).thenReturn(0L);
        when(adminDeliveryRepository.countByStatus(DeliveryStatus.BOOKED)).thenReturn(1L);
        when(adminDeliveryRepository.countByStatus(DeliveryStatus.DELAYED)).thenReturn(0L);
        when(adminDeliveryRepository.countByStatus(DeliveryStatus.FAILED)).thenReturn(0L);
        when(adminDeliveryRepository.findAll()).thenReturn(Arrays.asList(d1, d2));

        DashboardResponse response = adminService.getDashboard();

        assertNotNull(response);
        assertEquals(2L, response.getTotalDeliveries());
        assertEquals(300.0, response.getTotalRevenue());
        verify(adminDeliveryRepository, times(1)).count();
    }

    @Test
    void getAllDeliveries_ReturnsList() {
        when(adminDeliveryRepository.findAll()).thenReturn(Arrays.asList(sampleDelivery));

        List<AdminDelivery> result = adminService.getAllDeliveries();

        assertEquals(1, result.size());
        verify(adminDeliveryRepository, times(1)).findAll();
    }

    @Test
    void getDeliveryById_Found() {
        when(adminDeliveryRepository.findById(1L)).thenReturn(Optional.of(sampleDelivery));

        AdminDelivery result = adminService.getDeliveryById(1L);

        assertNotNull(result);
        assertEquals(1L, result.getId());
    }

    @Test
    void getDeliveryById_NotFound_ThrowsException() {
        when(adminDeliveryRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> adminService.getDeliveryById(99L));
    }

    @Test
    void getDeliveriesByStatus_ReturnsList() {
        when(adminDeliveryRepository.findByStatus(DeliveryStatus.BOOKED))
                .thenReturn(Arrays.asList(sampleDelivery));

        List<AdminDelivery> result = adminService.getDeliveriesByStatus("BOOKED");

        assertEquals(1, result.size());
        assertEquals(DeliveryStatus.BOOKED, result.get(0).getStatus());
    }

    @Test
    void updateDeliveryStatus_Success() {
        sampleDelivery.setStatus(DeliveryStatus.IN_TRANSIT);
        when(adminDeliveryRepository.findById(1L)).thenReturn(Optional.of(sampleDelivery));
        when(adminDeliveryRepository.save(any(AdminDelivery.class))).thenReturn(sampleDelivery);

        AdminDelivery result = adminService.updateDeliveryStatus(1L, "IN_TRANSIT");

        assertEquals(DeliveryStatus.IN_TRANSIT, result.getStatus());
        verify(adminDeliveryRepository, times(1)).save(any(AdminDelivery.class));
    }

    @Test
    void updateDeliveryStatus_NotFound_ThrowsException() {
        when(adminDeliveryRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> adminService.updateDeliveryStatus(99L, "BOOKED"));
    }

    @Test
    void resolveException_Success() {
        ResolveExceptionRequest request = new ResolveExceptionRequest();
        request.setResolvedNote("Issue resolved");
        request.setNewStatus("DELIVERED");

        when(adminDeliveryRepository.findById(1L)).thenReturn(Optional.of(sampleDelivery));
        when(adminDeliveryRepository.save(any(AdminDelivery.class))).thenReturn(sampleDelivery);

        AdminDelivery result = adminService.resolveException(1L, request);

        assertNotNull(result);
        verify(adminDeliveryRepository, times(1)).save(any(AdminDelivery.class));
    }

    @Test
    void resolveException_NotFound_ThrowsException() {
        when(adminDeliveryRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> adminService.resolveException(99L, new ResolveExceptionRequest()));
    }

    @Test
    void flagException_Success() {
        when(adminDeliveryRepository.findById(1L)).thenReturn(Optional.of(sampleDelivery));
        when(adminDeliveryRepository.save(any(AdminDelivery.class))).thenReturn(sampleDelivery);

        AdminDelivery result = adminService.flagException(1L, "Package damaged");

        assertNotNull(result);
        verify(adminDeliveryRepository, times(1)).save(any(AdminDelivery.class));
    }

    @Test
    void flagException_NotFound_ThrowsException() {
        when(adminDeliveryRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> adminService.flagException(99L, "reason"));
    }

    @Test
    void generateReport_Success() {
        AdminDelivery d1 = new AdminDelivery();
        d1.setStatus(DeliveryStatus.DELIVERED);
        d1.setServiceType("EXPRESS");
        d1.setReceiverCity("Pune");
        d1.setCharges(500.0);

        when(adminDeliveryRepository.findAll()).thenReturn(Arrays.asList(d1));

        ReportResponse report = adminService.generateReport();

        assertNotNull(report);
        assertEquals(1L, report.getTotalDeliveries());
        assertEquals(500.0, report.getTotalRevenue());
        assertTrue(report.getDeliveriesByStatus().containsKey("DELIVERED"));
    }

    @Test
    void deleteDelivery_Success() {
        when(adminDeliveryRepository.findById(1L)).thenReturn(Optional.of(sampleDelivery));
        doNothing().when(adminDeliveryRepository).deleteById(1L);

        assertDoesNotThrow(() -> adminService.deleteDelivery(1L));
        verify(adminDeliveryRepository, times(1)).deleteById(1L);
    }

    @Test
    void deleteDelivery_NotFound_ThrowsException() {
        when(adminDeliveryRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> adminService.deleteDelivery(99L));
    }

    @Test
    void getAllDeliveriesFromMainService_Success() {
        DeliveryResponse dr = new DeliveryResponse();
        dr.setId(1L);
        when(deliveryClient.getAllDeliveries()).thenReturn(Arrays.asList(dr));

        List<DeliveryResponse> result = adminService.getAllDeliveriesFromMainService();

        assertEquals(1, result.size());
        verify(deliveryClient, times(1)).getAllDeliveries();
    }

    @Test
    void getDeliveryFromMainService_Success() {
        DeliveryResponse dr = new DeliveryResponse();
        dr.setId(1L);
        when(deliveryClient.getDeliveryById(1L)).thenReturn(dr);

        DeliveryResponse result = adminService.getDeliveryFromMainService(1L);

        assertNotNull(result);
        assertEquals(1L, result.getId());
    }

    @Test
    void getTrackingHistoryFromTrackingService_Success() {
        TrackingEventResponse te = new TrackingEventResponse();
        when(trackingClient.getTrackingHistory("TRK001")).thenReturn(Arrays.asList(te));

        List<TrackingEventResponse> result = adminService.getTrackingHistoryFromTrackingService("TRK001");

        assertEquals(1, result.size());
        verify(trackingClient, times(1)).getTrackingHistory("TRK001");
    }

    @Test
    void getTrackingHistoryFromTrackingService_FeignFails_ThrowsException() {
        when(trackingClient.getTrackingHistory("INVALID")).thenThrow(new RuntimeException("Feign error"));

        assertThrows(ResourceNotFoundException.class,
                () -> adminService.getTrackingHistoryFromTrackingService("INVALID"));
    }
}
