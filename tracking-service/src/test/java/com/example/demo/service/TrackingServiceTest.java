package com.example.demo.service;

import com.example.demo.dto.DeliveryProofRequest;
import com.example.demo.dto.TrackingEventRequest;
import com.example.demo.entity.DeliveryProof;
import com.example.demo.entity.Document;
import com.example.demo.entity.TrackingEvent;
import com.example.demo.enums.TrackingStatus;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.feign.DeliveryClient;
import com.example.demo.feign.DeliveryExistResponse;
import com.example.demo.repository.DeliveryProofRepository;
import com.example.demo.repository.DocumentRepository;
import com.example.demo.repository.TrackingEventRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TrackingServiceTest {

    @Mock
    private TrackingEventRepository trackingEventRepository;

    @Mock
    private DocumentRepository documentRepository;

    @Mock
    private DeliveryProofRepository deliveryProofRepository;

    @Mock
    private DeliveryClient deliveryClient;

    @InjectMocks
    private TrackingService trackingService;

    private TrackingEvent sampleEvent;
    private TrackingEventRequest sampleEventRequest;
    private DeliveryExistResponse sampleDeliveryExist;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(trackingService, "uploadDir", "uploads/test");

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

        sampleDeliveryExist = new DeliveryExistResponse();
        sampleDeliveryExist.setId(10L);
        sampleDeliveryExist.setTrackingNumber("TRK001");
    }

    @Test
    void addTrackingEvent_Success() {
        when(deliveryClient.getDeliveryById(10L)).thenReturn(sampleDeliveryExist);
        when(trackingEventRepository.save(any(TrackingEvent.class))).thenReturn(sampleEvent);

        TrackingEvent result = trackingService.addTrackingEvent(sampleEventRequest);

        assertNotNull(result);
        assertEquals("TRK001", result.getTrackingNumber());
        assertEquals(TrackingStatus.IN_TRANSIT, result.getStatus());
        verify(trackingEventRepository, times(1)).save(any(TrackingEvent.class));
    }

    @Test
    void addTrackingEvent_DeliveryNotFound_ThrowsException() {
        when(deliveryClient.getDeliveryById(10L)).thenThrow(new RuntimeException("Not found"));

        assertThrows(ResourceNotFoundException.class, () -> trackingService.addTrackingEvent(sampleEventRequest));
    }

    @Test
    void addTrackingEvent_DeliveryNullId_ThrowsException() {
        DeliveryExistResponse emptyResponse = new DeliveryExistResponse();
        when(deliveryClient.getDeliveryById(10L)).thenReturn(emptyResponse);

        assertThrows(ResourceNotFoundException.class, () -> trackingService.addTrackingEvent(sampleEventRequest));
    }

    @Test
    void getTrackingHistory_Success() {
        when(trackingEventRepository.findByTrackingNumberOrderByEventTimeDesc("TRK001"))
                .thenReturn(Arrays.asList(sampleEvent));

        List<TrackingEvent> result = trackingService.getTrackingHistory("TRK001");

        assertEquals(1, result.size());
        assertEquals("TRK001", result.get(0).getTrackingNumber());
    }

    @Test
    void getTrackingHistory_NoEvents_ThrowsException() {
        when(trackingEventRepository.findByTrackingNumberOrderByEventTimeDesc("NOTEXIST"))
                .thenReturn(Collections.emptyList());

        assertThrows(ResourceNotFoundException.class, () -> trackingService.getTrackingHistory("NOTEXIST"));
    }

    @Test
    void getTrackingByDeliveryId_ReturnsList() {
        when(trackingEventRepository.findByDeliveryId(10L)).thenReturn(Arrays.asList(sampleEvent));

        List<TrackingEvent> result = trackingService.getTrackingByDeliveryId(10L);

        assertEquals(1, result.size());
        assertEquals(10L, result.get(0).getDeliveryId());
    }

    @Test
    void getTrackingByDeliveryId_EmptyList() {
        when(trackingEventRepository.findByDeliveryId(99L))
                .thenReturn(Collections.emptyList());

        List<TrackingEvent> result = trackingService.getTrackingByDeliveryId(99L);

        assertNotNull(result);
        assertEquals(0, result.size());
    }

    @Test
    void getDocuments_ReturnsList() {
        Document doc = new Document();
        doc.setTrackingNumber("TRK001");
        when(documentRepository.findByTrackingNumber("TRK001")).thenReturn(Arrays.asList(doc));

        List<Document> result = trackingService.getDocuments("TRK001");

        assertEquals(1, result.size());
        assertEquals("TRK001", result.get(0).getTrackingNumber());
    }

    @Test
    void uploadDocument_Success() throws Exception {
        MockMultipartFile mockFile =
                new MockMultipartFile(
                        "file",
                        "test.pdf",
                        "application/pdf",
                        "test content".getBytes()
                );

        Document doc = new Document();
        doc.setTrackingNumber("TRK001");
        doc.setDeliveryId(10L);
        doc.setFileName("test.pdf");

        when(documentRepository.save(any(Document.class))).thenReturn(doc);

        Document result = trackingService.uploadDocument("TRK001", 10L, mockFile);

        assertNotNull(result);
        assertEquals("TRK001", result.getTrackingNumber());
        verify(documentRepository, times(1)).save(any(Document.class));
    }

    @Test
    void addDeliveryProof_Success() {
        DeliveryProofRequest request = new DeliveryProofRequest();
        request.setTrackingNumber("TRK001");
        request.setDeliveryId(10L);
        request.setReceiverName("John Doe");
        request.setSignature("signature_data");

        DeliveryProof proof = new DeliveryProof();
        proof.setTrackingNumber("TRK001");
        proof.setDeliveryId(10L);
        proof.setReceiverName("John Doe");

        when(deliveryProofRepository.save(any(DeliveryProof.class))).thenReturn(proof);

        DeliveryProof result = trackingService.addDeliveryProof(request);

        assertNotNull(result);
        assertEquals("TRK001", result.getTrackingNumber());
        verify(deliveryProofRepository, times(1)).save(any(DeliveryProof.class));
    }

    @Test
    void getDeliveryProof_Found() {
        DeliveryProof proof = new DeliveryProof();
        proof.setTrackingNumber("TRK001");

        when(deliveryProofRepository.findByTrackingNumber("TRK001")).thenReturn(Optional.of(proof));

        DeliveryProof result = trackingService.getDeliveryProof("TRK001");

        assertNotNull(result);
        assertEquals("TRK001", result.getTrackingNumber());
    }

    @Test
    void getDeliveryProof_NotFound_ThrowsException() {
        when(deliveryProofRepository.findByTrackingNumber("NOTEXIST")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> trackingService.getDeliveryProof("NOTEXIST"));
    }
}