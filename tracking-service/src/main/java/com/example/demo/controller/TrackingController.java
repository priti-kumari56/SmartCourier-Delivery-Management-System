package com.example.demo.controller;

import com.example.demo.dto.DeliveryProofRequest;
import com.example.demo.dto.TrackingEventRequest;
import com.example.demo.entity.DeliveryProof;
import com.example.demo.entity.Document;
import com.example.demo.entity.TrackingEvent;
import com.example.demo.service.TrackingService;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@Tag(name = "Tracking Service", description = "Tracking and Document APIs")
@RestController
@RequestMapping("/tracking")
public class TrackingController {

    private static final Logger log = LoggerFactory.getLogger(TrackingController.class);

    @Autowired
    private TrackingService trackingService;

    @PostMapping("/event")
    public ResponseEntity<TrackingEvent> addTrackingEvent(@Valid @RequestBody TrackingEventRequest request) {
        TrackingEvent event = trackingService.addTrackingEvent(request);
        return new ResponseEntity<>(event, HttpStatus.CREATED);
    }

    @GetMapping("/{trackingNumber}")
    public ResponseEntity<List<TrackingEvent>> getTrackingHistory(@PathVariable String trackingNumber) {
        List<TrackingEvent> events = trackingService.getTrackingHistory(trackingNumber);
        return new ResponseEntity<>(events, HttpStatus.OK);
    }

    @GetMapping("/delivery/{deliveryId}")
    public ResponseEntity<List<TrackingEvent>> getTrackingByDeliveryId(@PathVariable Long deliveryId) {
        List<TrackingEvent> events = trackingService.getTrackingByDeliveryId(deliveryId);
        return new ResponseEntity<>(events, HttpStatus.OK);
    }

    @PostMapping(value = "/documents/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Document> uploadDocument(
            @RequestParam String trackingNumber,
            @RequestParam Long deliveryId,
            @RequestPart("file") MultipartFile file) throws IOException {
        Document document = trackingService.uploadDocument(trackingNumber, deliveryId, file);
        return new ResponseEntity<>(document, HttpStatus.CREATED);
    }

    @GetMapping("/documents/{trackingNumber}")
    public ResponseEntity<List<Document>> getDocuments(@PathVariable String trackingNumber) {
        List<Document> documents = trackingService.getDocuments(trackingNumber);
        return new ResponseEntity<>(documents, HttpStatus.OK);
    }

    @GetMapping("/documents/download/{id}")
    public ResponseEntity<Resource> downloadDocument(@PathVariable Long id) {
        log.info("Request to download document with id: {}", id);
        try {
            Document document = trackingService.getDocumentById(id);
            log.info("Found document metadata: {}, path: {}", document.getFileName(), document.getFilePath());
            
            Path filePath = Paths.get(document.getFilePath());
            Resource resource = new FileSystemResource(filePath.toFile());

            if (!resource.exists() || !resource.isReadable()) {
                log.error("File not found or not readable: {}", document.getFilePath());
                return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(document.getFileType()))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + document.getFileName() + "\"")
                    .body(resource);
        } catch (Exception e) {
            log.error("Error downloading document: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/proof")
    public ResponseEntity<DeliveryProof> addDeliveryProof(@Valid @RequestBody DeliveryProofRequest request) {
        DeliveryProof proof = trackingService.addDeliveryProof(request);
        return new ResponseEntity<>(proof, HttpStatus.CREATED);
    }

    @GetMapping("/proof/{trackingNumber}")
    public ResponseEntity<DeliveryProof> getDeliveryProof(@PathVariable String trackingNumber) {
        DeliveryProof proof = trackingService.getDeliveryProof(trackingNumber);
        return new ResponseEntity<>(proof, HttpStatus.OK);
    }
}
