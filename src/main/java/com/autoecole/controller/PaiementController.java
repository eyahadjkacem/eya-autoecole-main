package com.autoecole.controller;

import com.autoecole.dto.request.PaiementRequest;
import com.autoecole.dto.response.PaiementResponse;
import com.autoecole.service.finance.IPaiementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/paiements")
@RequiredArgsConstructor
public class PaiementController {

    private final IPaiementService paiementService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<List<PaiementResponse>> getAll() {
        return ResponseEntity.ok(paiementService.getAll());
    }

    @GetMapping("/contrat/{contratId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE') or (hasRole('ELEVE') and @contratService.getById(#contratId).eleveId == principal.userId)")
    public ResponseEntity<List<PaiementResponse>> getByContrat(@PathVariable Long contratId) {
        return ResponseEntity.ok(paiementService.getByContrat(contratId));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<PaiementResponse> create(@Valid @RequestBody PaiementRequest request) {
        return new ResponseEntity<>(paiementService.create(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}/valider")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<PaiementResponse> validerPaiement(@PathVariable Long id) {
        return ResponseEntity.ok(paiementService.validerPaiement(id));
    }
}
