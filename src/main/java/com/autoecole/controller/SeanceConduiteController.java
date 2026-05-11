package com.autoecole.controller;

import com.autoecole.dto.request.SeanceConduiteRequest;
import com.autoecole.entity.enums.StatutPresence;
import com.autoecole.security.CustomUserDetails;
import com.autoecole.service.conduite.ISeanceConduiteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/seances-conduite")
@RequiredArgsConstructor
@Slf4j
public class SeanceConduiteController {

    private final ISeanceConduiteService seanceConduiteService;

    @PutMapping("/{id}/presence")
    @PreAuthorize("hasRole('MONITEUR')")
    public ResponseEntity<Void> marquerPresence(
            @PathVariable Long id,
            @RequestParam StatutPresence statut,
            @AuthenticationPrincipal CustomUserDetails user) {
        seanceConduiteService.marquerPresence(id, statut, user.getUserId());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/annuler")
    @PreAuthorize("hasRole('MONITEUR')")
    public ResponseEntity<Void> annulerSeance(
            @PathVariable Long id,
            @RequestParam String raison,
            @AuthenticationPrincipal CustomUserDetails user) {
        seanceConduiteService.annulerSeance(id, raison, user.getUserId());
        return ResponseEntity.ok().build();
    }

    @PostMapping
    @PreAuthorize("hasRole('MONITEUR')")
    public ResponseEntity<Void> createSeance(
            @Valid @RequestBody SeanceConduiteRequest request,
            @AuthenticationPrincipal CustomUserDetails user) {
        seanceConduiteService.createSeance(request, user.getUserId());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/prochaines")
    @PreAuthorize("hasRole('MONITEUR')")
    public ResponseEntity<?> getUpcomingSessions(
            @AuthenticationPrincipal CustomUserDetails user) {
        try {
            log.info("🔍 Récupération des séances à venir pour le moniteur ID: {}", user.getUserId());
            return ResponseEntity.ok(seanceConduiteService.getUpcomingSessionsForMoniteur(user.getUserId()));
        } catch (Exception e) {
            log.error("❌ Erreur lors de la récupération des séances: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erreur interne: " + e.getMessage());
        }
    }
}
