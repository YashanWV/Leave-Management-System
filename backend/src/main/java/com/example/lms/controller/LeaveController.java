package com.example.lms.controller;

import com.example.lms.dto.LeaveCreateRequest;
import com.example.lms.dto.LeaveResponse;
import com.example.lms.service.LeaveService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class LeaveController {

    private final LeaveService leaveService;

    @PostMapping("/leaves")
    public ResponseEntity<?> create(@Valid @RequestBody LeaveCreateRequest req) {
        try {
            LeaveResponse response = leaveService.create(req);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(409).body(ex.getMessage());
        }
    }
}
