package com.autoecole.controller;

import com.autoecole.dto.request.InscriptionRequest;
import com.autoecole.dto.response.EleveResponse;
import com.autoecole.service.inscription.IInscriptionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/inscriptions")
@RequiredArgsConstructor
public class InscriptionController {

    private final IInscriptionService inscriptionService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<EleveResponse> inscrire(@Valid @RequestBody InscriptionRequest request) {
        return new ResponseEntity<>(inscriptionService.inscrireEleve(request), HttpStatus.CREATED);
    }
}
