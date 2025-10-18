package com.example.lms.service;

import com.example.lms.dto.LeaveResponse;
import com.example.lms.model.LeaveRequest;
import com.example.lms.repo.LeaveRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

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

}