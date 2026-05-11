package com.autoecole.controller;

import com.autoecole.dto.request.ConfigurationRequest;
import com.autoecole.dto.response.ConfigurationResponse;
import com.autoecole.service.statistique.IConfigurationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/configuration")
@RequiredArgsConstructor
public class ConfigurationController {

    private final IConfigurationService configurationService;

    @GetMapping
    public ResponseEntity<ConfigurationResponse> get() {
        return ResponseEntity.ok(configurationService.get());
    }

    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ConfigurationResponse> update(@RequestBody ConfigurationRequest request) {
        return ResponseEntity.ok(configurationService.update(request));
    }
}
