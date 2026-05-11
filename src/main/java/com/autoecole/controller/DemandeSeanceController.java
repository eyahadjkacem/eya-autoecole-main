package com.autoecole.controller;

import com.autoecole.dto.request.DemandeSeanceRequest;
import com.autoecole.dto.response.DemandeSeanceResponse;
import com.autoecole.security.CustomUserDetails;
import com.autoecole.service.conduite.IDemandeSeanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/demandes-seance")
@RequiredArgsConstructor
public class DemandeSeanceController {

    private final IDemandeSeanceService demandeSeanceService;

    // ─── ÉLÈVE ───────────────────────────────────────────────────────────────────

    @GetMapping("/mes-demandes")
    @PreAuthorize("hasRole('ELEVE')")
    public ResponseEntity<List<DemandeSeanceResponse>> getMesDemandes(@AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(demandeSeanceService.getByEleve(user.getUserId()));
    }

    @PostMapping
    @PreAuthorize("hasRole('ELEVE')")
    public ResponseEntity<DemandeSeanceResponse> create(
            @AuthenticationPrincipal CustomUserDetails user,
            @Valid @RequestBody DemandeSeanceRequest request) {
        return new ResponseEntity<>(demandeSeanceService.create(user.getUserId(), request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}/annuler")
    @PreAuthorize("hasRole('ELEVE')")
    public ResponseEntity<Void> annulerParEleve(@PathVariable Long id, @AuthenticationPrincipal CustomUserDetails user) {
        demandeSeanceService.annulerParEleve(id, user.getUserId());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/accepter-proposition")
    @PreAuthorize("hasRole('ELEVE')")
    public ResponseEntity<Void> accepterProposition(@PathVariable Long id, @AuthenticationPrincipal CustomUserDetails user) {
        demandeSeanceService.accepterProposition(id, user.getUserId());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/refuser-proposition")
    @PreAuthorize("hasRole('ELEVE')")
    public ResponseEntity<Void> refuserProposition(@PathVariable Long id, @AuthenticationPrincipal CustomUserDetails user) {
        demandeSeanceService.refuserProposition(id, user.getUserId());
        return ResponseEntity.ok().build();
    }

    // ─── MONITEUR ────────────────────────────────────────────────────────────────

    @GetMapping("/moniteur/en-attente")
    @PreAuthorize("hasRole('MONITEUR')")
    public ResponseEntity<List<DemandeSeanceResponse>> getDemandesMoniteur(@AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(demandeSeanceService.getDemandesForMoniteur(user.getUserId()));
    }

    @PutMapping("/{id}/approuver")
    @PreAuthorize("hasRole('MONITEUR')")
    public ResponseEntity<Void> approuverDemande(@PathVariable Long id, @AuthenticationPrincipal CustomUserDetails user) {
        demandeSeanceService.approuverDemande(id, user.getUserId());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/valider")
    @PreAuthorize("hasRole('MONITEUR')")
    public ResponseEntity<Void> validerDemande(@PathVariable Long id, @AuthenticationPrincipal CustomUserDetails user) {
        demandeSeanceService.validerDemande(id, user.getUserId());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/refuser")
    @PreAuthorize("hasRole('MONITEUR')")
    public ResponseEntity<Void> refuserDemande(@PathVariable Long id, @RequestParam String raison, @AuthenticationPrincipal CustomUserDetails user) {
        demandeSeanceService.refuserDemande(id, raison, user.getUserId());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/modifier")
    @PreAuthorize("hasRole('MONITEUR')")
    public ResponseEntity<Void> modifierDemande(@PathVariable Long id, @RequestBody DemandeSeanceRequest request, @AuthenticationPrincipal CustomUserDetails user) {
        demandeSeanceService.modifierDemande(id, request, user.getUserId());
        return ResponseEntity.ok().build();
    }
}
