package com.autoecole.controller;

import com.autoecole.entity.Permis;
import com.autoecole.repository.PermisRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/permis")
@RequiredArgsConstructor
public class PermisController {

    private final PermisRepository permisRepository;

    @GetMapping
    public ResponseEntity<List<Permis>> getAll() {
        return ResponseEntity.ok(permisRepository.findAll());
    }
}
