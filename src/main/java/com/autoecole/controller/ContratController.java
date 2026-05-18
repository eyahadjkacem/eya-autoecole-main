package com.autoecole.controller;

import com.autoecole.dto.request.ContratRequest;
import com.autoecole.dto.response.ContratResponse;
import com.autoecole.service.inscription.IContratService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import com.autoecole.security.CustomUserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/contrats")
@RequiredArgsConstructor
public class ContratController {

    private final IContratService contratService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<List<ContratResponse>> getAll() {
        return ResponseEntity.ok(contratService.getAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE') or (hasRole('ELEVE') and @contratService.getById(#id).eleveId == principal.userId)")
    public ResponseEntity<ContratResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(contratService.getById(id));
    }

    @GetMapping("/eleve/{eleveId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE', 'MONITEUR', 'FORMATEUR_CODE') or (hasRole('ELEVE') and #eleveId == principal.userId)")
    public ResponseEntity<List<ContratResponse>> getByEleve(@PathVariable Long eleveId) {
        return ResponseEntity.ok(contratService.getByEleve(eleveId));
    }

    @GetMapping("/moniteur/mes-contrats")
    @PreAuthorize("hasRole('MONITEUR')")
    public ResponseEntity<List<ContratResponse>> getMesContratsMoniteur(@AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(contratService.getContratsByMoniteur(user.getUserId()));
    }

    @GetMapping("/formateur-code/mes-contrats")
    @PreAuthorize("hasRole('FORMATEUR_CODE')")
    public ResponseEntity<List<ContratResponse>> getMesContratsFormateurCode(@AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(contratService.getContratsByFormateurCode(user.getUserId()));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<ContratResponse> create(@Valid @RequestBody ContratRequest request) {
        return new ResponseEntity<>(contratService.create(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<ContratResponse> update(@PathVariable Long id, @Valid @RequestBody ContratRequest request) {
        return ResponseEntity.ok(contratService.update(id, request));
    }

    @PutMapping("/{id}/terminer")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<Void> terminate(@PathVariable Long id) {
        contratService.terminate(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/archiver")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<Void> archive(@PathVariable Long id) {
        contratService.archive(id);
        return ResponseEntity.noContent().build();
    }
}
