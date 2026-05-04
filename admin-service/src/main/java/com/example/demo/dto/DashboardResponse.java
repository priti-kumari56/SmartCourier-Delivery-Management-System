package com.example.demo.dto;

public class DashboardResponse {

    private Long totalDeliveries;
    private Long totalDelivered;
    private Long totalInTransit;
    private Long totalPending;
    private Long totalDelayed;
    private Long totalFailed;
    private Double totalRevenue;

    public DashboardResponse() {}

    public DashboardResponse(Long totalDeliveries, Long totalDelivered,
                             Long totalInTransit, Long totalPending,
                             Long totalDelayed, Long totalFailed,
                             Double totalRevenue) {
        this.totalDeliveries = totalDeliveries;
        this.totalDelivered = totalDelivered;
        this.totalInTransit = totalInTransit;
        this.totalPending = totalPending;
        this.totalDelayed = totalDelayed;
        this.totalFailed = totalFailed;
        this.totalRevenue = totalRevenue;
    }

    public Long getTotalDeliveries() {
        return totalDeliveries;
    }

    public Long getTotalDelivered() {
        return totalDelivered;
    }

    public Long getTotalInTransit() {
        return totalInTransit;
    }

    public Long getTotalPending() {
        return totalPending;
    }

    public Long getTotalDelayed() {
        return totalDelayed;
    }

    public Long getTotalFailed() {
        return totalFailed;
    }

    public Double getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalDeliveries(Long totalDeliveries) {
        this.totalDeliveries = totalDeliveries;
    }

    public void setTotalDelivered(Long totalDelivered) {
        this.totalDelivered = totalDelivered;
    }

    public void setTotalInTransit(Long totalInTransit) {
        this.totalInTransit = totalInTransit;
    }

    public void setTotalPending(Long totalPending) {
        this.totalPending = totalPending;
    }

    public void setTotalDelayed(Long totalDelayed) {
        this.totalDelayed = totalDelayed;
    }

    public void setTotalFailed(Long totalFailed) {
        this.totalFailed = totalFailed;
    }

    public void setTotalRevenue(Double totalRevenue) {
        this.totalRevenue = totalRevenue;
    }
}