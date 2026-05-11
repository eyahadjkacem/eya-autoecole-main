package com.autoecole.controller;

import com.autoecole.dto.request.ExamenRequest;
import com.autoecole.dto.request.ExamenResultRequest;
import com.autoecole.dto.response.ExamenResponse;
import com.autoecole.service.conduite.IExamenConduiteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/examens-conduite")
@RequiredArgsConstructor
public class ExamenConduiteController {

    private final IExamenConduiteService examenConduiteService;

    @PostMapping
    public ResponseEntity<Void> creerExamen(@RequestBody ExamenRequest request) {
        examenConduiteService.creerExamen(request);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<Void> modifierExamen(@PathVariable Long id, @RequestBody ExamenRequest request) {
        examenConduiteService.modifierExamen(id, request);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> annulerExamen(@PathVariable Long id) {
        examenConduiteService.annulerExamen(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/resultat")
    public ResponseEntity<Void> enregistrerResultat(@RequestBody ExamenResultRequest request) {
        examenConduiteService.enregistrerResultat(request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/planifies")
    public ResponseEntity<List<ExamenResponse>> getPlanifies(@RequestParam Long moniteurId) {
        return ResponseEntity.ok(examenConduiteService.getPlanifiesForMoniteur(moniteurId));
    }

    @GetMapping("/historique/{contratId}")
    public ResponseEntity<List<ExamenResponse>> getHistorique(@PathVariable Long contratId) {
        return ResponseEntity.ok(examenConduiteService.getHistorique(contratId));
    }
}
