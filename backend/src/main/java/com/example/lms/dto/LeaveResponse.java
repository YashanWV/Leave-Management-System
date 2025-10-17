package com.example.lms.dto;

import com.example.lms.model.LeaveStatus;
import java.time.LocalDate;

public record LeaveResponse(
        Long id,
        String employeeUsername,
        LocalDate fromDate,
        LocalDate toDate,
        String reason,
        LeaveStatus status) {

}