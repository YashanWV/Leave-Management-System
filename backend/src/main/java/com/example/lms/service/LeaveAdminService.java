package com.example.lms.service;

import com.example.lms.dto.LeaveResponse;
import com.example.lms.model.LeaveRequest;
import com.example.lms.model.LeaveStatus;
import com.example.lms.repo.LeaveRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LeaveAdminService {

    private final LeaveRequestRepository leaveRepo;

    public Page<LeaveResponse> listAll(Pageable pageable) {
        Pageable effective = pageable == null || pageable.getSort().isUnsorted()
                ? PageRequest.of(pageable == null ? 0 : pageable.getPageNumber(),
                        pageable == null ? 10 : pageable.getPageSize(),
                        Sort.by(Sort.Direction.DESC, "id"))
                : pageable;

        Page<LeaveRequest> page = leaveRepo.findAll(effective);

        return page.map(l -> new LeaveResponse(
                l.getId(),
                l.getEmployee().getUsername(),
                l.getFromDate(),
                l.getToDate(),
                l.getReason(),
                l.getStatus()));
    }

    public LeaveResponse getById(Long id) {
        LeaveRequest l = leaveRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Leave not found"));

        return new LeaveResponse(
                l.getId(),
                l.getEmployee().getUsername(),
                l.getFromDate(),
                l.getToDate(),
                l.getReason(),
                l.getStatus());
    }

    public void cancelPendingAsAdmin(Long id) {
        LeaveRequest entity = leaveRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Leave not found"));

        if (entity.getStatus() != LeaveStatus.PENDING) {
            throw new IllegalStateException("Only PENDING leaves can be cancelled");
        }

        leaveRepo.delete(entity);
    }

    public LeaveResponse approve(Long id) {
        LeaveRequest entity = leaveRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Leave not found"));

        if (entity.getStatus() != LeaveStatus.PENDING) {
            throw new IllegalStateException("Only PENDING leaves can be approved");
        }

        entity.setStatus(LeaveStatus.APPROVED);
        LeaveRequest saved = leaveRepo.save(entity);

        return new LeaveResponse(
                saved.getId(),
                saved.getEmployee().getUsername(),
                saved.getFromDate(),
                saved.getToDate(),
                saved.getReason(),
                saved.getStatus());
    }

    public LeaveResponse reject(Long id) {
        LeaveRequest entity = leaveRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Leave not found"));

        if (entity.getStatus() != LeaveStatus.PENDING) {
            throw new IllegalStateException("Only PENDING leaves can be rejected");
        }

        entity.setStatus(LeaveStatus.REJECTED);
        LeaveRequest saved = leaveRepo.save(entity);

        return new LeaveResponse(
                saved.getId(),
                saved.getEmployee().getUsername(),
                saved.getFromDate(),
                saved.getToDate(),
                saved.getReason(),
                saved.getStatus());
    }

}