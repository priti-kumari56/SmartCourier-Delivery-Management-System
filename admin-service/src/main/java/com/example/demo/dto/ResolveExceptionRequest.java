package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;

public class ResolveExceptionRequest {

    @NotBlank
    private String resolvedNote;

    @NotBlank
    private String newStatus;

    public ResolveExceptionRequest() {}

    public String getResolvedNote() {
        return resolvedNote;
    }

    public String getNewStatus() {
        return newStatus;
    }

    public void setResolvedNote(String resolvedNote) {
        this.resolvedNote = resolvedNote;
    }

    public void setNewStatus(String newStatus) {
        this.newStatus = newStatus;
    }
}