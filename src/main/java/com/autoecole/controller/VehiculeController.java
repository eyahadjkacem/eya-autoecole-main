package com.autoecole.controller;

import com.autoecole.dto.request.VehiculeRequest;
import com.autoecole.entity.enums.StatutVehicule;
import com.autoecole.entity.Vehicule;
import com.autoecole.service.vehicule.IVehiculeService;
import com.autoecole.security.CustomUserDetails;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import lombok.extern.slf4j.Slf4j;

import java.util.List;

@RestController
@RequestMapping("/api/vehicules")
@RequiredArgsConstructor
@Slf4j
public class VehiculeController {

    private final IVehiculeService vehiculeService;

    @GetMapping
    public ResponseEntity<List<Vehicule>> getAll() {
        return ResponseEntity.ok(vehiculeService.getAll());
    }

    @GetMapping("/mon-vehicule")
    public ResponseEntity<Vehicule> getMonVehicule(@AuthenticationPrincipal CustomUserDetails user) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(vehiculeService.getByMoniteur(user.getUserId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Vehicule> getById(@PathVariable Long id) {
        return ResponseEntity.ok(vehiculeService.getById(id));
    }

    @PostMapping
    public ResponseEntity<Vehicule> create(@Valid @RequestBody VehiculeRequest request) {
        return new ResponseEntity<>(vehiculeService.create(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Vehicule> update(@PathVariable Long id, @Valid @RequestBody VehiculeRequest request) {
        return ResponseEntity.ok(vehiculeService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        vehiculeService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/statut")
    public ResponseEntity<?> updateStatut(
            @PathVariable Long id,
            @RequestParam StatutVehicule statut,
            @RequestParam(required = false) String commentaire,
            @AuthenticationPrincipal CustomUserDetails user) {
        try {
            Long userId = (user != null) ? user.getUserId() : null;
            log.info("🚗 Mise à jour statut véhicule {} vers {} par moniteur {}", id, statut, userId);
            return ResponseEntity.ok(vehiculeService.updateStatut(id, statut, commentaire, userId));
        } catch (Exception e) {
            log.error("❌ Erreur lors de la mise à jour du statut du véhicule: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erreur: " + e.getMessage());
        }
    }
}
