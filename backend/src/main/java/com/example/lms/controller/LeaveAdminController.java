package com.example.lms.controller;

import com.example.lms.dto.LeaveResponse;
import com.example.lms.service.LeaveAdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class LeaveAdminController {

    private final LeaveAdminService leaveAdminService;

    // Admin: list all leaves (paged)
    @GetMapping("/leaves")
    public ResponseEntity<Page<LeaveResponse>> listAll(
            @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(leaveAdminService.listAll(pageable));
    }
}