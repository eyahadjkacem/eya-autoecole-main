package com.autoecole.controller;

import com.autoecole.dto.request.PresenceRequest;
import com.autoecole.dto.request.SeanceCodeRequest;
import com.autoecole.dto.response.EleveResponse;
import com.autoecole.dto.response.InscriptionSeanceResponse;
import com.autoecole.dto.response.SeanceCodeResponse;
import com.autoecole.service.conduite.ISeanceCodeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/seances-code")
@RequiredArgsConstructor
public class SeanceCodeController {

    private final ISeanceCodeService seanceCodeService;

    @PostMapping
    @PreAuthorize("hasRole('FORMATEUR_CODE')")
    public ResponseEntity<SeanceCodeResponse> create(@RequestBody SeanceCodeRequest request) {
        return ResponseEntity.ok(seanceCodeService.createSeance(request));
    }

    @GetMapping("/mes-seances")
    @PreAuthorize("hasRole('FORMATEUR_CODE')")
    public ResponseEntity<List<SeanceCodeResponse>> getMesSeances() {
        return ResponseEntity.ok(seanceCodeService.getMesSeances());
    }

    @GetMapping("/mes-eleves")
    @PreAuthorize("hasRole('FORMATEUR_CODE')")
    public ResponseEntity<List<EleveResponse>> getMesEleves() {
        return ResponseEntity.ok(seanceCodeService.getMesElevesAssigned());
    }

    @GetMapping("/{id}/inscrits")
    @PreAuthorize("hasRole('FORMATEUR_CODE')")
    public ResponseEntity<List<InscriptionSeanceResponse>> getInscrits(@PathVariable Long id) {
        return ResponseEntity.ok(seanceCodeService.getInscrits(id));
    }

    @PostMapping("/presences")
    @PreAuthorize("hasRole('FORMATEUR_CODE')")
    public ResponseEntity<Void> enregistrerPresences(@RequestBody PresenceRequest request) {
        seanceCodeService.enregistrerPresences(request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/eleve/disponibles")
    @PreAuthorize("hasRole('ELEVE')")
    public ResponseEntity<List<SeanceCodeResponse>> getSeancesDisponibles() {
        return ResponseEntity.ok(seanceCodeService.getSeancesDisponibles());
    }

    @GetMapping("/eleve/mes-inscriptions")
    @PreAuthorize("hasRole('ELEVE')")
    public ResponseEntity<List<SeanceCodeResponse>> getMesInscriptions() {
        return ResponseEntity.ok(seanceCodeService.getMesInscriptions());
    }

    @PostMapping("/eleve/inscrire/{id}")
    @PreAuthorize("hasRole('ELEVE')")
    public ResponseEntity<Void> inscrire(@PathVariable Long id) {
        seanceCodeService.inscrireEleve(id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/eleve/desinscrire/{id}")
    @PreAuthorize("hasRole('ELEVE')")
    public ResponseEntity<Void> desinscrire(@PathVariable Long id) {
        seanceCodeService.desinscrireEleve(id);
        return ResponseEntity.ok().build();
    }
    @PutMapping("/{id}/annuler")
    @PreAuthorize("hasRole('FORMATEUR_CODE')")
    public ResponseEntity<Void> annuler(@PathVariable Long id) {
        seanceCodeService.annulerSeance(id);
        return ResponseEntity.ok().build();
    }
}
