package com.autoecole.controller;

import com.autoecole.dto.request.EmployeRequest;
import com.autoecole.dto.request.DeactivateRequest;
import com.autoecole.dto.response.EmployeResponse;
import com.autoecole.entity.enums.TypeRole;
import com.autoecole.service.utilisateur.IEmployeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/employes")
@RequiredArgsConstructor
public class EmployeController {

    private final IEmployeService employeService;

    @GetMapping("/moniteurs")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<Page<EmployeResponse>> getMoniteurs(@RequestParam(required = false) Boolean actif, Pageable pageable) {
        return ResponseEntity.ok(employeService.getMoniteurs(actif, pageable));
    }

    @GetMapping("/formateurs")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<Page<EmployeResponse>> getFormateurs(@RequestParam(required = false) Boolean actif, Pageable pageable) {
        return ResponseEntity.ok(employeService.getFormateurs(actif, pageable));
    }

    @GetMapping("/secretaires")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<EmployeResponse>> getSecretaires(@RequestParam(required = false) Boolean actif, Pageable pageable) {
        return ResponseEntity.ok(employeService.getSecretaires(actif, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<EmployeResponse> getEmploye(@PathVariable Long id, @RequestParam TypeRole role) {
        return ResponseEntity.ok(employeService.getEmployeById(id, role));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EmployeResponse> createEmploye(@Valid @RequestBody EmployeRequest request) {
        return new ResponseEntity<>(employeService.createEmploye(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EmployeResponse> updateEmploye(@PathVariable Long id, @Valid @RequestBody EmployeRequest request) {
        return ResponseEntity.ok(employeService.updateEmploye(id, request));
    }

    @GetMapping("/{id}/check-deactivation")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> checkDeactivation(@PathVariable Long id, @RequestParam TypeRole role) {
        return ResponseEntity.ok(employeService.checkDeactivation(id, role));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deactivateEmploye(@PathVariable Long id, @RequestParam TypeRole role,
                                                   @RequestBody(required = false) DeactivateRequest request) {
        employeService.deactivateEmploye(id, role, request != null ? request.getReassignments() : null);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/reactivate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> reactivateEmploye(@PathVariable Long id, @RequestParam TypeRole role) {
        employeService.reactivateEmploye(id, role);
        return ResponseEntity.ok().build();
    }
}
