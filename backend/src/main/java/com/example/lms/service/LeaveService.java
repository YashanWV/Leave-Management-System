package com.example.lms.service;

import com.example.lms.dto.LeaveCreateRequest;
import com.example.lms.dto.LeaveResponse;
import com.example.lms.model.LeaveRequest;
import com.example.lms.model.LeaveStatus;
import com.example.lms.repo.AppUserRepository;
import com.example.lms.repo.LeaveRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LeaveService {

    private final LeaveRequestRepository leaveRepo;
    private final AppUserRepository userRepo;

    public LeaveResponse create(LeaveCreateRequest req) {
        var user = userRepo.findById(req.employeeUsername())
                .orElseThrow(() -> new IllegalArgumentException("Employee not found"));

        if (req.fromDate().isAfter(req.toDate())) {
            throw new IllegalArgumentException("fromDate must be before toDate");
        }

        if (leaveRepo.existsApprovedOverlap(user.getUsername(), req.fromDate(),
                req.toDate())) {
            throw new IllegalStateException("Conflicts with an existing approved leave");
        }

        var entity = LeaveRequest.builder()
                .employee(user)
                .fromDate(req.fromDate())
                .toDate(req.toDate())
                .reason(req.reason())
                .status(LeaveStatus.PENDING)
                .build();

        var saved = leaveRepo.save(entity);

        return new LeaveResponse(
                ((LeaveRequest) saved).getId(),
                ((LeaveRequest) saved).getEmployee().getUsername(),
                ((LeaveRequest) saved).getFromDate(),
                ((LeaveRequest) saved).getToDate(),
                ((LeaveRequest) saved).getReason(),
                ((LeaveRequest) saved).getStatus());
    }
}