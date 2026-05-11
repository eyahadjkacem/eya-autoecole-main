package com.autoecole.controller;

import com.autoecole.security.CustomUserDetails;
import com.autoecole.service.conduite.IPlanningService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/planning")
@RequiredArgsConstructor
public class PlanningController {

    private final IPlanningService planningService;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getWeekPlanning(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart) {
        return ResponseEntity.ok(planningService.getWeekPlanning(weekStart));
    }

    @GetMapping("/moniteur/{moniteurId}")
    public ResponseEntity<List<Map<String, Object>>> getMoniteurPlanning(
            @PathVariable Long moniteurId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart) {
        return ResponseEntity.ok(planningService.getMoniteurWeekPlanning(moniteurId, weekStart));
    }

    @GetMapping("/mon-planning")
    @PreAuthorize("hasRole('ELEVE')")
    public ResponseEntity<List<Map<String, Object>>> getMonPlanning(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart,
            @RequestParam(required = false) Long contratId) {
        return ResponseEntity.ok(planningService.getEleveWeekPlanning(user.getUserId(), weekStart, contratId));
    }

    @GetMapping("/formateur")
    @PreAuthorize("hasRole('FORMATEUR_CODE')")
    public ResponseEntity<List<Map<String, Object>>> getFormateurPlanning(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart) {
        return ResponseEntity.ok(planningService.getFormateurWeekPlanning(user.getUserId(), weekStart));
    }

    @GetMapping("/formateur/{formateurId}")
    @PreAuthorize("hasAnyRole('ELEVE', 'ADMIN', 'SECRETAIRE')")
    public ResponseEntity<List<Map<String, Object>>> getFormateurPlanningById(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long formateurId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart) {
        
        if (user.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ELEVE"))) {
            return ResponseEntity.ok(planningService.getFormateurWeekPlanningForEleve(formateurId, user.getUserId(), weekStart));
        }
        return ResponseEntity.ok(planningService.getFormateurWeekPlanning(formateurId, weekStart));
    }

    @GetMapping("/moniteur/mon-planning")
    @PreAuthorize("hasRole('MONITEUR')")
    public ResponseEntity<List<Map<String, Object>>> getMonPlanningMoniteur(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart) {
        return ResponseEntity.ok(planningService.getMoniteurWeekPlanning(user.getUserId(), weekStart));
    }
}
