package com.example.lms.controller;

import com.example.lms.dto.LeaveResponse;
import com.example.lms.service.LeaveEmployeeService;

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
public class LeaveEmployeeController {

    private final LeaveEmployeeService leaveEmployeeService;

    @GetMapping(value = "/leaves", params = { "username" })
    public ResponseEntity<Page<LeaveResponse>> listAll(
            @RequestParam(required = true) String username,
            @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {

        return ResponseEntity.ok(leaveEmployeeService.listAll(username, pageable));
    }

}