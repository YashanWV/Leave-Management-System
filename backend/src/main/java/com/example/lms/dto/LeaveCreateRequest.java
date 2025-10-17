package com.example.lms.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record LeaveCreateRequest(
        @NotBlank String employeeUsername,
        @NotNull LocalDate fromDate,
        @NotNull LocalDate toDate,
        @NotBlank @Size(max = 500) String reason) {
}
