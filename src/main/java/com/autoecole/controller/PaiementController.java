package com.autoecole.controller;

import com.autoecole.dto.request.PaiementRequest;
import com.autoecole.dto.response.PaiementResponse;
import com.autoecole.service.finance.PaiementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/paiements")
@RequiredArgsConstructor
public class PaiementController {

    private final PaiementService paiementService;

    @GetMapping
    public ResponseEntity<List<PaiementResponse>> getAll() {
        return ResponseEntity.ok(paiementService.getAll());
    }

    @GetMapping("/contrat/{contratId}")
    public ResponseEntity<List<PaiementResponse>> getByContrat(@PathVariable Long contratId) {
        return ResponseEntity.ok(paiementService.getByContrat(contratId));
    }

    @PostMapping
    public ResponseEntity<PaiementResponse> create(@Valid @RequestBody PaiementRequest request) {
        return new ResponseEntity<>(paiementService.create(request), HttpStatus.CREATED);
    }
}
