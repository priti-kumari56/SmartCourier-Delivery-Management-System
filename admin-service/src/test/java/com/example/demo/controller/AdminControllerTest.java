package com.example.demo.controller;

import com.example.demo.dto.AdminDeliveryRequest;
import com.example.demo.dto.DashboardResponse;
import com.example.demo.dto.ReportResponse;
import com.example.demo.dto.ResolveExceptionRequest;
import com.example.demo.entity.AdminDelivery;
import com.example.demo.enums.DeliveryStatus;
import com.example.demo.feign.DeliveryResponse;
import com.example.demo.feign.TrackingEventResponse;
import com.example.demo.service.AdminService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Arrays;
import java.util.HashMap;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class AdminControllerTest {

    private MockMvc mockMvc;

    @Mock
    private AdminService adminService;

    @InjectMocks
    private AdminController adminController;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private AdminDelivery sampleDelivery;
    private AdminDeliveryRequest sampleRequest;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(adminController).build();

        sampleDelivery = new AdminDelivery();
        sampleDelivery.setId(1L);
        sampleDelivery.setTrackingNumber("TRK001");
        sampleDelivery.setCustomerId(10L);
        sampleDelivery.setServiceType("STANDARD");
        sampleDelivery.setStatus(DeliveryStatus.BOOKED);

        sampleRequest = new AdminDeliveryRequest();
        sampleRequest.setTrackingNumber("TRK001");
        sampleRequest.setCustomerId(10L);
        sampleRequest.setServiceType("STANDARD");
        sampleRequest.setStatus("BOOKED");
    }

    @Test
    void createDeliveryRecord_Returns201() throws Exception {
        when(adminService.createDeliveryRecord(any(AdminDeliveryRequest.class))).thenReturn(sampleDelivery);

        mockMvc.perform(post("/admin/deliveries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleRequest)))
                .andExpect(status().isCreated());
    }

    @Test
    void getDashboard_Returns200() throws Exception {
        DashboardResponse dashboard = new DashboardResponse(5L, 2L, 1L, 1L, 0L, 0L, 1500.0);
        when(adminService.getDashboard()).thenReturn(dashboard);

        mockMvc.perform(get("/admin/dashboard"))
                .andExpect(status().isOk());
    }

    @Test
    void getAllDeliveries_Returns200() throws Exception {
        when(adminService.getAllDeliveries()).thenReturn(Arrays.asList(sampleDelivery));

        mockMvc.perform(get("/admin/deliveries"))
                .andExpect(status().isOk());
    }

    @Test
    void getDeliveryById_Returns200() throws Exception {
        when(adminService.getDeliveryById(1L)).thenReturn(sampleDelivery);

        mockMvc.perform(get("/admin/deliveries/1"))
                .andExpect(status().isOk());
    }

    @Test
    void getDeliveriesByStatus_Returns200() throws Exception {
        when(adminService.getDeliveriesByStatus("BOOKED")).thenReturn(Arrays.asList(sampleDelivery));

        mockMvc.perform(get("/admin/deliveries/status/BOOKED"))
                .andExpect(status().isOk());
    }

    @Test
    void updateDeliveryStatus_Returns200() throws Exception {
        when(adminService.updateDeliveryStatus(1L, "DELIVERED")).thenReturn(sampleDelivery);

        mockMvc.perform(put("/admin/deliveries/1/status")
                        .param("status", "DELIVERED"))
                .andExpect(status().isOk());
    }

    @Test
    void resolveException_Returns200() throws Exception {
        ResolveExceptionRequest request = new ResolveExceptionRequest();
        request.setResolvedNote("Fixed");
        request.setNewStatus("DELIVERED");

        when(adminService.resolveException(eq(1L), any(ResolveExceptionRequest.class))).thenReturn(sampleDelivery);

        mockMvc.perform(put("/admin/deliveries/1/resolve")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }

    @Test
    void flagException_Returns200() throws Exception {
        when(adminService.flagException(1L, "Broken package")).thenReturn(sampleDelivery);

        mockMvc.perform(put("/admin/deliveries/1/flag")
                        .param("reason", "Broken package"))
                .andExpect(status().isOk());
    }

    @Test
    void generateReport_Returns200() throws Exception {
        ReportResponse report = new ReportResponse();
        report.setTotalDeliveries(3L);
        report.setTotalRevenue(900.0);
        report.setDeliveriesByStatus(new HashMap<>());
        report.setDeliveriesByServiceType(new HashMap<>());
        report.setDeliveriesByCity(new HashMap<>());

        when(adminService.generateReport()).thenReturn(report);

        mockMvc.perform(get("/admin/reports"))
                .andExpect(status().isOk());
    }

    @Test
    void deleteDelivery_Returns200() throws Exception {
        doNothing().when(adminService).deleteDelivery(1L);

        mockMvc.perform(delete("/admin/deliveries/1"))
                .andExpect(status().isOk())
                .andExpect(content().string("Delivery deleted successfully"));
    }

    @Test
    void getAllDeliveriesFromMainService_Returns200() throws Exception {
        DeliveryResponse dr = new DeliveryResponse();
        dr.setId(1L);
        when(adminService.getAllDeliveriesFromMainService()).thenReturn(Arrays.asList(dr));

        mockMvc.perform(get("/admin/feign/deliveries"))
                .andExpect(status().isOk());
    }

    @Test
    void getDeliveryFromMainService_Returns200() throws Exception {
        DeliveryResponse dr = new DeliveryResponse();
        dr.setId(1L);
        when(adminService.getDeliveryFromMainService(1L)).thenReturn(dr);

        mockMvc.perform(get("/admin/feign/deliveries/1"))
                .andExpect(status().isOk());
    }

    @Test
    void getTrackingHistory_Returns200() throws Exception {
        TrackingEventResponse te = new TrackingEventResponse();
        when(adminService.getTrackingHistoryFromTrackingService("TRK001")).thenReturn(Arrays.asList(te));

        mockMvc.perform(get("/admin/feign/tracking/TRK001"))
                .andExpect(status().isOk());
    }
}
