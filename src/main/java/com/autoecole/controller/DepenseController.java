package com.autoecole.controller;

import com.autoecole.dto.request.DepenseRequest;
import com.autoecole.dto.request.RemboursementRequest;
import com.autoecole.dto.response.DepenseResponse;
import com.autoecole.service.finance.IDepenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/depenses")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class DepenseController {

    private final IDepenseService depenseService;

    @GetMapping
    public List<DepenseResponse> getAll() {
        return depenseService.getAll();
    }

    @PostMapping
    public ResponseEntity<DepenseResponse> create(@RequestBody DepenseRequest request) {
        return ResponseEntity.ok(depenseService.create(request));
    }

    @PostMapping("/remboursement")
    public ResponseEntity<DepenseResponse> rembourser(@RequestBody RemboursementRequest request) {
        return ResponseEntity.ok(depenseService.rembourser(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        depenseService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
