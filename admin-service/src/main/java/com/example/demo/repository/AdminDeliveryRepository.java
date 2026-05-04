package com.example.demo.repository;

import com.example.demo.entity.AdminDelivery;
import com.example.demo.enums.DeliveryStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AdminDeliveryRepository extends JpaRepository<AdminDelivery, Long> {
    List<AdminDelivery> findByStatus(DeliveryStatus status);
    List<AdminDelivery> findByCustomerId(Long customerId);
    List<AdminDelivery> findByServiceType(String serviceType);
    Long countByStatus(DeliveryStatus status);
}