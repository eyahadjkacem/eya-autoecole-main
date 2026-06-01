package com.autoecole.controller;

import com.autoecole.dto.request.ExamenCodeGroupRequest;
import com.autoecole.dto.request.ExamenRequest;
import com.autoecole.dto.request.ExamenResultRequest;
import com.autoecole.dto.response.ExamenResponse;
import com.autoecole.service.conduite.IExamenCodeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/examens-code")
@RequiredArgsConstructor
public class ExamenCodeController {

    private final IExamenCodeService examenCodeService;

    @PostMapping("/creer")
    @PreAuthorize("hasRole('FORMATEUR_CODE')")
    public ResponseEntity<Void> creerExamen(@RequestBody ExamenCodeGroupRequest request) {
        examenCodeService.creerExamen(request);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/annuler/{contratId}")
    @PreAuthorize("hasRole('FORMATEUR_CODE')")
    public ResponseEntity<Void> annulerExamen(@PathVariable Long contratId) {
        examenCodeService.annulerExamen(contratId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/resultat")
    @PreAuthorize("hasRole('FORMATEUR_CODE')")
    public ResponseEntity<Void> enregistrerResultat(@RequestBody ExamenResultRequest request) {
        examenCodeService.enregistrerResultat(request);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/modifier")
    @PreAuthorize("hasRole('FORMATEUR_CODE')")
    public ResponseEntity<Void> modifierExamen(@RequestBody ExamenRequest request) {
        examenCodeService.modifierExamen(request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/dernier/{contratId}")
    @PreAuthorize("hasRole('FORMATEUR_CODE')")
    public ResponseEntity<ExamenResponse> getDernierExamen(@PathVariable Long contratId) {
        return ResponseEntity.ok(examenCodeService.getDernierExamen(contratId));
    }

    @GetMapping("/historique/{contratId}")
    @PreAuthorize("hasRole('FORMATEUR_CODE')")
    public ResponseEntity<List<ExamenResponse>> getHistorique(@PathVariable Long contratId) {
        return ResponseEntity.ok(examenCodeService.getHistoriqueExamens(contratId));
    }

    @GetMapping("/mes-examens-planifies")
    @PreAuthorize("hasRole('FORMATEUR_CODE')")
    public ResponseEntity<List<ExamenResponse>> getMesExamensPlanifies() {
        return ResponseEntity.ok(examenCodeService.getMesExamensPlanifies());
    }
}
