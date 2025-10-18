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

    @GetMapping(value = "/leaves", params = { "id" })
    public ResponseEntity<?> getOne(@RequestParam(required = true) Long id) {
        try {
            LeaveResponse resp = leaveAdminService.getById(id);
            return ResponseEntity.ok(resp);
        } catch (IllegalArgumentException ex) {
            // Leave not found
            return ResponseEntity.status(404).body("Leave not found");
        }
    }

    @DeleteMapping(value = "leaves/{id}", params = "!username")
    public ResponseEntity<?> deleteAsAdmin(@PathVariable Long id) {
        try {
            leaveAdminService.cancelPendingAsAdmin(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException ex) { // not found
            return ResponseEntity.status(404).body(ex.getMessage());
        } catch (IllegalStateException ex) { // not pending
            return ResponseEntity.status(409).body(ex.getMessage());
        }
    }

    @PutMapping("/leaves/{id}/approve")
    public ResponseEntity<?> approve(@PathVariable Long id) {
        try {
            LeaveResponse resp = leaveAdminService.approve(id);
            return ResponseEntity.ok(resp);
        } catch (IllegalArgumentException ex) { // not found
            return ResponseEntity.status(404).body(ex.getMessage());
        } catch (IllegalStateException ex) { // not pending
            return ResponseEntity.status(409).body(ex.getMessage());
        }
    }

    @PutMapping("/leaves/{id}/reject")
    public ResponseEntity<?> reject(@PathVariable Long id) {
        try {
            LeaveResponse resp = leaveAdminService.reject(id);
            return ResponseEntity.ok(resp);
        } catch (IllegalArgumentException ex) { // not found
            return ResponseEntity.status(404).body(ex.getMessage());
        } catch (IllegalStateException ex) { // not pending
            return ResponseEntity.status(409).body(ex.getMessage());
        }
    }
}