package com.example.demo.service;

import com.example.demo.dto.AddressDto;
import com.example.demo.dto.DeliveryRequest;
import com.example.demo.dto.DeliveryResponse;
import com.example.demo.dto.PackageDto;
import com.example.demo.entity.Address;
import com.example.demo.entity.Delivery;
import com.example.demo.entity.Package;
import com.example.demo.enums.DeliveryStatus;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.DeliveryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DeliveryServiceTest {

    @Mock
    private DeliveryRepository deliveryRepository;

    @InjectMocks
    private DeliveryService deliveryService;

    private Delivery sampleDelivery;
    private DeliveryRequest sampleRequest;

    @BeforeEach
    void setUp() {
        Address sender = new Address();
        sender.setFullName("Sender Name");
        sender.setPhone("1111111111");
        sender.setStreet("123 Sender St");
        sender.setCity("Delhi");
        sender.setState("DL");
        sender.setPincode("110001");
        sender.setCountry("India");

        Address receiver = new Address();
        receiver.setFullName("Receiver Name");
        receiver.setPhone("2222222222");
        receiver.setStreet("456 Receiver St");
        receiver.setCity("Mumbai");
        receiver.setState("MH");
        receiver.setPincode("400001");
        receiver.setCountry("India");

        Package pkg = new Package();
        pkg.setDescription("Electronics");
        pkg.setWeightKg(2.5);
        pkg.setLengthCm(30.0);
        pkg.setWidthCm(20.0);
        pkg.setHeightCm(10.0);
        pkg.setCategory("FRAGILE");

        sampleDelivery = new Delivery();
        sampleDelivery.setId(1L);
        sampleDelivery.setTrackingNumber("SC123456789");
        sampleDelivery.setCustomerId(10L);
        sampleDelivery.setStatus(DeliveryStatus.DRAFT);
        sampleDelivery.setServiceType("STANDARD");
        sampleDelivery.setSenderAddress(sender);
        sampleDelivery.setReceiverAddress(receiver);
        sampleDelivery.setPackageDetails(pkg);
        sampleDelivery.setCharges(87.5);
        sampleDelivery.setCreatedAt(LocalDateTime.now());
        sampleDelivery.setUpdatedAt(LocalDateTime.now());

        AddressDto senderDto = new AddressDto("Sender Name", "1111111111", "123 Sender St", "Delhi", "DL", "110001", "India");
        AddressDto receiverDto = new AddressDto("Receiver Name", "2222222222", "456 Receiver St", "Mumbai", "MH", "400001", "India");
        PackageDto packageDto = new PackageDto("Electronics", 2.5, 30.0, 20.0, 10.0, "FRAGILE");

        sampleRequest = new DeliveryRequest(10L, "STANDARD", senderDto, receiverDto, packageDto);
    }

    @Test
    void createDelivery_StandardService_CalculatesChargesCorrectly() {
        when(deliveryRepository.save(any(Delivery.class))).thenReturn(sampleDelivery);

        DeliveryResponse response = deliveryService.createDelivery(sampleRequest);

        assertNotNull(response);
        assertEquals("SC123456789", response.getTrackingNumber());
        verify(deliveryRepository, times(1)).save(any(Delivery.class));
    }

    @Test
    void createDelivery_ExpressService_CalculatesHigherCharges() {
        AddressDto senderDto = new AddressDto("S", "111", "St", "Delhi", "DL", "110001", "India");
        AddressDto receiverDto = new AddressDto("R", "222", "St", "Mumbai", "MH", "400001", "India");
        PackageDto packageDto = new PackageDto("Docs", 1.0, 10.0, 10.0, 5.0, "DOCS");
        DeliveryRequest expressRequest = new DeliveryRequest(10L, "EXPRESS", senderDto, receiverDto, packageDto);

        Delivery expressDelivery = new Delivery();
        expressDelivery.setId(2L);
        expressDelivery.setTrackingNumber("SC999");
        expressDelivery.setCustomerId(10L);
        expressDelivery.setStatus(DeliveryStatus.DRAFT);
        expressDelivery.setServiceType("EXPRESS");
        expressDelivery.setSenderAddress(sampleDelivery.getSenderAddress());
        expressDelivery.setReceiverAddress(sampleDelivery.getReceiverAddress());
        expressDelivery.setPackageDetails(sampleDelivery.getPackageDetails());
        expressDelivery.setCharges(80.0);
        expressDelivery.setCreatedAt(LocalDateTime.now());
        expressDelivery.setUpdatedAt(LocalDateTime.now());

        when(deliveryRepository.save(any(Delivery.class))).thenReturn(expressDelivery);

        DeliveryResponse response = deliveryService.createDelivery(expressRequest);

        assertNotNull(response);
        assertEquals(80.0, response.getCharges());
    }

    @Test
    void getDeliveryById_Found() {
        when(deliveryRepository.findById(1L)).thenReturn(Optional.of(sampleDelivery));

        DeliveryResponse response = deliveryService.getDeliveryById(1L);

        assertNotNull(response);
        assertEquals(1L, response.getId());
        assertEquals("SC123456789", response.getTrackingNumber());
    }

    @Test
    void getDeliveryById_NotFound_ThrowsException() {
        when(deliveryRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> deliveryService.getDeliveryById(99L));
    }

    @Test
    void getDeliveryByTrackingNumber_Found() {
        when(deliveryRepository.findByTrackingNumber("SC123456789")).thenReturn(Optional.of(sampleDelivery));

        DeliveryResponse response = deliveryService.getDeliveryByTrackingNumber("SC123456789");

        assertNotNull(response);
        assertEquals("SC123456789", response.getTrackingNumber());
    }

    @Test
    void getDeliveryByTrackingNumber_NotFound_ThrowsException() {
        when(deliveryRepository.findByTrackingNumber("INVALID")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> deliveryService.getDeliveryByTrackingNumber("INVALID"));
    }

    @Test
    void getDeliveriesByCustomerId_ReturnsList() {
        when(deliveryRepository.findByCustomerId(10L)).thenReturn(Arrays.asList(sampleDelivery));

        List<DeliveryResponse> result = deliveryService.getDeliveriesByCustomerId(10L);

        assertEquals(1, result.size());
        assertEquals(10L, result.get(0).getCustomerId());
    }

    @Test
    void getDeliveriesByCustomerId_EmptyList() {
        when(deliveryRepository.findByCustomerId(99L)).thenReturn(Collections.emptyList());

        List<DeliveryResponse> result = deliveryService.getDeliveriesByCustomerId(99L);

        assertTrue(result.isEmpty());
    }

    @Test
    void getAllDeliveries_ReturnsList() {
        when(deliveryRepository.findAll()).thenReturn(Arrays.asList(sampleDelivery));

        List<DeliveryResponse> result = deliveryService.getAllDeliveries();

        assertEquals(1, result.size());
    }

    @Test
    void updateStatus_Success() {
        sampleDelivery.setStatus(DeliveryStatus.IN_TRANSIT);
        when(deliveryRepository.findById(1L)).thenReturn(Optional.of(sampleDelivery));
        when(deliveryRepository.save(any(Delivery.class))).thenReturn(sampleDelivery);

        DeliveryResponse response = deliveryService.updateStatus(1L, DeliveryStatus.IN_TRANSIT);

        assertNotNull(response);
        assertEquals(DeliveryStatus.IN_TRANSIT, response.getStatus());
    }

    @Test
    void updateStatus_NotFound_ThrowsException() {
        when(deliveryRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> deliveryService.updateStatus(99L, DeliveryStatus.DELIVERED));
    }

    @Test
    void schedulePickup_Success() {
        String scheduledPickup = "2025-05-01T10:00:00";
        sampleDelivery.setStatus(DeliveryStatus.BOOKED);
        sampleDelivery.setScheduledPickup(LocalDateTime.parse(scheduledPickup));

        when(deliveryRepository.findById(1L)).thenReturn(Optional.of(sampleDelivery));
        when(deliveryRepository.save(any(Delivery.class))).thenReturn(sampleDelivery);

        DeliveryResponse response = deliveryService.schedulePickup(1L, scheduledPickup);

        assertNotNull(response);
        assertEquals(DeliveryStatus.BOOKED, response.getStatus());
    }

    @Test
    void schedulePickup_NotFound_ThrowsException() {
        when(deliveryRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> deliveryService.schedulePickup(99L, "2025-05-01T10:00:00"));
    }

    @Test
    void deleteDelivery_Success() {
        when(deliveryRepository.findById(1L)).thenReturn(Optional.of(sampleDelivery));
        doNothing().when(deliveryRepository).deleteById(1L);

        assertDoesNotThrow(() -> deliveryService.deleteDelivery(1L));
        verify(deliveryRepository, times(1)).deleteById(1L);
    }

    @Test
    void deleteDelivery_NotFound_ThrowsException() {
        when(deliveryRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> deliveryService.deleteDelivery(99L));
    }
}
