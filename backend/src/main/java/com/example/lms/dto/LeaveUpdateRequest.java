package com.example.lms.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record LeaveUpdateRequest(
        @NotNull LocalDate fromDate,
        @NotNull LocalDate toDate,
        @NotBlank String reason) {
}