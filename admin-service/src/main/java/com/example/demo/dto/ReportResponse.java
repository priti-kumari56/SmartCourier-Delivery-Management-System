package com.example.demo.dto;

import java.util.Map;

public class ReportResponse {

    private Long totalDeliveries;
    private Double totalRevenue;
    private Map<String, Long> deliveriesByStatus;
    private Map<String, Long> deliveriesByServiceType;
    private Map<String, Long> deliveriesByCity;

    public ReportResponse() {}

    public Long getTotalDeliveries() {
        return totalDeliveries;
    }

    public Double getTotalRevenue() {
        return totalRevenue;
    }

    public Map<String, Long> getDeliveriesByStatus() {
        return deliveriesByStatus;
    }

    public Map<String, Long> getDeliveriesByServiceType() {
        return deliveriesByServiceType;
    }

    public Map<String, Long> getDeliveriesByCity() {
        return deliveriesByCity;
    }

    public void setTotalDeliveries(Long totalDeliveries) {
        this.totalDeliveries = totalDeliveries;
    }

    public void setTotalRevenue(Double totalRevenue) {
        this.totalRevenue = totalRevenue;
    }

    public void setDeliveriesByStatus(Map<String, Long> deliveriesByStatus) {
        this.deliveriesByStatus = deliveriesByStatus;
    }

    public void setDeliveriesByServiceType(Map<String, Long> deliveriesByServiceType) {
        this.deliveriesByServiceType = deliveriesByServiceType;
    }

    public void setDeliveriesByCity(Map<String, Long> deliveriesByCity) {
        this.deliveriesByCity = deliveriesByCity;
    }
}