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

    @PutMapping(value = "/leaves/{id}", params = { "username" })
    public ResponseEntity<?> updateMine(
            @PathVariable Long id,
            @RequestParam String username,
            @RequestBody @jakarta.validation.Valid com.example.lms.dto.LeaveUpdateRequest req) {

        try {
            var resp = leaveEmployeeService.updatePendingByOwner(id, username, req);
            return ResponseEntity.ok(resp);
        } catch (IllegalArgumentException ex) { // not found / bad dates
            return ResponseEntity.badRequest().body(ex.getMessage());
        } catch (SecurityException ex) { // not owner
            return ResponseEntity.status(403).body(ex.getMessage());
        } catch (IllegalStateException ex) { // not pending
            return ResponseEntity.status(409).body(ex.getMessage());
        }
    }

    @DeleteMapping(value = "/leaves/{id}", params = { "username" })
    public ResponseEntity<?> deleteMine(
            @PathVariable Long id,
            @RequestParam String username) {

        try {
            leaveEmployeeService.cancelPendingByOwner(id, username);
            return ResponseEntity.noContent().build(); // 204
        } catch (IllegalArgumentException ex) { // not found
            return ResponseEntity.status(404).body(ex.getMessage());
        } catch (SecurityException ex) { // not owner
            return ResponseEntity.status(403).body(ex.getMessage());
        } catch (IllegalStateException ex) { // not pending
            return ResponseEntity.status(409).body(ex.getMessage());
        }
    }

}