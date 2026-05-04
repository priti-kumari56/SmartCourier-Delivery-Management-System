package com.example.demo.controller;

import com.example.demo.dto.AddressDto;
import com.example.demo.dto.DeliveryRequest;
import com.example.demo.dto.DeliveryResponse;
import com.example.demo.dto.PackageDto;
import com.example.demo.enums.DeliveryStatus;
import com.example.demo.service.DeliveryService;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDateTime;
import java.util.Arrays;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class DeliveryControllerTest {

    private MockMvc mockMvc;

    @Mock
    private DeliveryService deliveryService;

    @InjectMocks
    private DeliveryController deliveryController;

    private final ObjectMapper objectMapper = new ObjectMapper()
            .registerModule(new JavaTimeModule())
            .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

    private DeliveryResponse sampleResponse;
    private DeliveryRequest sampleRequest;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(deliveryController).build();

        AddressDto senderDto = new AddressDto("Sender Name", "1111111111", "123 Sender St", "Delhi", "DL", "110001", "India");
        AddressDto receiverDto = new AddressDto("Receiver Name", "2222222222", "456 Receiver St", "Mumbai", "MH", "400001", "India");
        PackageDto packageDto = new PackageDto("Electronics", 2.5, 30.0, 20.0, 10.0, "FRAGILE");

        sampleResponse = new DeliveryResponse(1L, "SC123", 10L, DeliveryStatus.DRAFT, "STANDARD",
                senderDto, receiverDto, packageDto, 87.5,
                LocalDateTime.now(), LocalDateTime.now(), null);

        sampleRequest = new DeliveryRequest(10L, "STANDARD", senderDto, receiverDto, packageDto);
    }

    @Test
    void createDelivery_Returns201() throws Exception {
        when(deliveryService.createDelivery(any(DeliveryRequest.class))).thenReturn(sampleResponse);

        mockMvc.perform(post("/deliveries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleRequest)))
                .andExpect(status().isCreated());
    }

    @Test
    void getDeliveryById_Returns200() throws Exception {
        when(deliveryService.getDeliveryById(1L)).thenReturn(sampleResponse);

        mockMvc.perform(get("/deliveries/1"))
                .andExpect(status().isOk());
    }

    @Test
    void getDeliveryByTrackingNumber_Returns200() throws Exception {
        when(deliveryService.getDeliveryByTrackingNumber("SC123")).thenReturn(sampleResponse);

        mockMvc.perform(get("/deliveries/track/SC123"))
                .andExpect(status().isOk());
    }

    @Test
    void getDeliveriesByCustomerId_Returns200() throws Exception {
        when(deliveryService.getDeliveriesByCustomerId(10L)).thenReturn(Arrays.asList(sampleResponse));

        mockMvc.perform(get("/deliveries/customer/10"))
                .andExpect(status().isOk());
    }

    @Test
    void getAllDeliveries_Returns200() throws Exception {
        when(deliveryService.getAllDeliveries()).thenReturn(Arrays.asList(sampleResponse));

        mockMvc.perform(get("/deliveries"))
                .andExpect(status().isOk());
    }

    @Test
    void updateStatus_Returns200() throws Exception {
        when(deliveryService.updateStatus(1L, DeliveryStatus.DELIVERED)).thenReturn(sampleResponse);

        mockMvc.perform(put("/deliveries/1/status")
                        .param("status", "DELIVERED"))
                .andExpect(status().isOk());
    }

    @Test
    void schedulePickup_Returns200() throws Exception {
        when(deliveryService.schedulePickup(1L, "2025-05-01T10:00:00")).thenReturn(sampleResponse);

        mockMvc.perform(put("/deliveries/1/schedule")
                        .param("scheduledPickup", "2025-05-01T10:00:00"))
                .andExpect(status().isOk());
    }

    @Test
    void deleteDelivery_Returns200() throws Exception {
        doNothing().when(deliveryService).deleteDelivery(1L);

        mockMvc.perform(delete("/deliveries/1"))
                .andExpect(status().isOk())
                .andExpect(content().string("Delivery deleted successfully"));
    }
}
