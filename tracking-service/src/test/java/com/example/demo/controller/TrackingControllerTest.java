package com.example.demo.controller;

import com.example.demo.dto.DeliveryProofRequest;
import com.example.demo.dto.TrackingEventRequest;
import com.example.demo.entity.DeliveryProof;
import com.example.demo.entity.Document;
import com.example.demo.entity.TrackingEvent;
import com.example.demo.enums.TrackingStatus;
import com.example.demo.service.TrackingService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Arrays;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class TrackingControllerTest {

    private MockMvc mockMvc;

    @Mock
    private TrackingService trackingService;

    @InjectMocks
    private TrackingController trackingController;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private TrackingEvent sampleEvent;
    private TrackingEventRequest sampleEventRequest;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(trackingController).build();

        sampleEvent = new TrackingEvent();
        sampleEvent.setId(1L);
        sampleEvent.setTrackingNumber("TRK001");
        sampleEvent.setDeliveryId(10L);
        sampleEvent.setStatus(TrackingStatus.IN_TRANSIT);
        sampleEvent.setLocation("Delhi Hub");
        sampleEvent.setDescription("Package in transit");

        sampleEventRequest = new TrackingEventRequest();
        sampleEventRequest.setTrackingNumber("TRK001");
        sampleEventRequest.setDeliveryId(10L);
        sampleEventRequest.setStatus("IN_TRANSIT");
        sampleEventRequest.setLocation("Delhi Hub");
        sampleEventRequest.setDescription("Package in transit");
    }

    @Test
    void addTrackingEvent_Returns201() throws Exception {
        when(trackingService.addTrackingEvent(any(TrackingEventRequest.class))).thenReturn(sampleEvent);

        mockMvc.perform(post("/tracking/event")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleEventRequest)))
                .andExpect(status().isCreated());
    }

    @Test
    void getTrackingHistory_Returns200() throws Exception {
        when(trackingService.getTrackingHistory("TRK001")).thenReturn(Arrays.asList(sampleEvent));

        mockMvc.perform(get("/tracking/TRK001"))
                .andExpect(status().isOk());
    }

    @Test
    void getTrackingByDeliveryId_Returns200() throws Exception {
        when(trackingService.getTrackingByDeliveryId(10L)).thenReturn(Arrays.asList(sampleEvent));

        mockMvc.perform(get("/tracking/delivery/10"))
                .andExpect(status().isOk());
    }

    @Test
    void getDocuments_Returns200() throws Exception {
        Document doc = new Document();
        doc.setTrackingNumber("TRK001");
        when(trackingService.getDocuments("TRK001")).thenReturn(Arrays.asList(doc));

        mockMvc.perform(get("/tracking/documents/TRK001"))
                .andExpect(status().isOk());
    }

    @Test
    void uploadDocument_Returns200() throws Exception {
        MockMultipartFile mockFile =
                new MockMultipartFile(
                        "file",
                        "test.pdf",
                        "application/pdf",
                        "test content".getBytes()
                );

        Document doc = new Document();
        doc.setTrackingNumber("TRK001");

        when(trackingService.uploadDocument(eq("TRK001"), eq(10L), any()))
                .thenReturn(doc);

        mockMvc.perform(multipart("/tracking/documents/upload")
                        .file(mockFile)
                        .param("trackingNumber", "TRK001")
                        .param("deliveryId", "10"))
                .andExpect(status().is2xxSuccessful());
    }

    @Test
    void addDeliveryProof_Returns201() throws Exception {
        DeliveryProofRequest request = new DeliveryProofRequest();
        request.setTrackingNumber("TRK001");
        request.setDeliveryId(10L);
        request.setReceiverName("John Doe");
        request.setSignature("signature_data");

        DeliveryProof proof = new DeliveryProof();
        proof.setTrackingNumber("TRK001");
        proof.setReceiverName("John Doe");

        when(trackingService.addDeliveryProof(any(DeliveryProofRequest.class))).thenReturn(proof);

        mockMvc.perform(post("/tracking/proof")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());
    }

    @Test
    void getDeliveryProof_Returns200() throws Exception {
        DeliveryProof proof = new DeliveryProof();
        proof.setTrackingNumber("TRK001");

        when(trackingService.getDeliveryProof("TRK001")).thenReturn(proof);

        mockMvc.perform(get("/tracking/proof/TRK001"))
                .andExpect(status().isOk());
    }
}