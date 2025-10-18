package com.example.lms.service;

import com.example.lms.dto.LeaveResponse;
import com.example.lms.dto.LeaveUpdateRequest;
import com.example.lms.model.LeaveRequest;
import com.example.lms.model.LeaveStatus;
import com.example.lms.repo.LeaveRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LeaveEmployeeService {

    private final LeaveRequestRepository leaveRepo;

    public Page<LeaveResponse> listAll(String employeeUsername, Pageable pageable) {
        Pageable effective = pageable == null || pageable.getSort().isUnsorted()
                ? PageRequest.of(pageable == null ? 0 : pageable.getPageNumber(),
                        pageable == null ? 10 : pageable.getPageSize(),
                        Sort.by(Sort.Direction.DESC, "id"))
                : pageable;

        Page<LeaveRequest> page;
        if (employeeUsername != null && !employeeUsername.isBlank()) {
            page = leaveRepo.findByEmployeeUsername(employeeUsername, effective);
        } else {
            page = leaveRepo.findAll(effective);
        }

        return page.map(l -> new LeaveResponse(
                l.getId(),
                l.getEmployee().getUsername(),
                l.getFromDate(),
                l.getToDate(),
                l.getReason(),
                l.getStatus()));
    }

    public LeaveResponse updatePendingByOwner(Long id, String username, LeaveUpdateRequest req) {
        // 404 if leave not found
        LeaveRequest entity = leaveRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Leave not found"));

        // 403 if not owner
        if (!entity.getEmployee().getUsername().equals(username)) {
            throw new SecurityException("Forbidden: not the owner of this leave");
        }

        // 409 if not PENDING
        if (entity.getStatus() != LeaveStatus.PENDING) {
            throw new IllegalStateException("Only PENDING leaves can be edited");
        }

        // basic validation
        if (req.fromDate().isAfter(req.toDate())) {
            throw new IllegalArgumentException("fromDate must be on/before toDate");
        }

        // apply updates
        entity.setFromDate(req.fromDate());
        entity.setToDate(req.toDate());
        entity.setReason(req.reason());

        LeaveRequest saved = leaveRepo.save(entity);

        return new LeaveResponse(
                saved.getId(),
                saved.getEmployee().getUsername(),
                saved.getFromDate(),
                saved.getToDate(),
                saved.getReason(),
                saved.getStatus());
    }

    public void cancelPendingByOwner(Long id, String username) {
        LeaveRequest entity = leaveRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Leave not found"));

        if (!entity.getEmployee().getUsername().equals(username)) {
            throw new SecurityException("Forbidden: not the owner of this leave");
        }

        if (entity.getStatus() != LeaveStatus.PENDING) {
            throw new IllegalStateException("Only PENDING leaves can be cancelled");
        }

        leaveRepo.delete(entity);
    }

}