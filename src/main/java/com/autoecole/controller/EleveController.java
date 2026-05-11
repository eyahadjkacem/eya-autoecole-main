package com.autoecole.controller;

import com.autoecole.dto.request.EleveRequest;
import com.autoecole.dto.response.EleveResponse;
import com.autoecole.entity.enums.StatutEleve;
import com.autoecole.security.CustomUserDetails;
import com.autoecole.service.utilisateur.IEleveService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/eleves")
@RequiredArgsConstructor
public class EleveController {

    private final IEleveService eleveService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE', 'MONITEUR')")
    public ResponseEntity<Page<EleveResponse>> getAllEleves(Pageable pageable) {
        return ResponseEntity.ok(eleveService.getAllEleves(pageable));
    }

    @GetMapping("/statut/{statut}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<Page<EleveResponse>> getElevesByStatut(@PathVariable StatutEleve statut, Pageable pageable) {
        return ResponseEntity.ok(eleveService.getElevesByStatut(statut, pageable));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE', 'MONITEUR')")
    public ResponseEntity<Page<EleveResponse>> searchEleves(@RequestParam String q, Pageable pageable) {
        return ResponseEntity.ok(eleveService.searchEleves(q, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE', 'MONITEUR')")
    public ResponseEntity<EleveResponse> getEleve(@PathVariable Long id) {
        return ResponseEntity.ok(eleveService.getEleveById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<EleveResponse> updateEleve(@PathVariable Long id, @Valid @RequestBody EleveRequest request) {
        return ResponseEntity.ok(eleveService.updateEleve(id, request));
    }

    @PutMapping("/{id}/archiver")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<Void> archiverEleve(@PathVariable Long id) {
        eleveService.archiverEleve(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/reactiver")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<Void> reactiverEleve(@PathVariable Long id) {
        eleveService.reactiverEleve(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('ELEVE')")
    public ResponseEntity<EleveResponse> getMyProfile(@AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(eleveService.getEleveById(user.getUserId()));
    }

    @GetMapping("/moniteur/mes-eleves")
    @PreAuthorize("hasRole('MONITEUR')")
    public ResponseEntity<List<EleveResponse>> getMesEleves(@AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(eleveService.getElevesByMoniteur(user.getUserId()));
    }
}
