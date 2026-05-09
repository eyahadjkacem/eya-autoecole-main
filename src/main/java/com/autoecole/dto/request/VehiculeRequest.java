package com.autoecole.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDate;

@Data
public class VehiculeRequest {
    @NotBlank(message = "L'immatriculation est obligatoire")
    private String immatriculation;

    @NotBlank(message = "La marque est obligatoire")
    private String marque;

    private String modele;
    private LocalDate dateAchat;
    private Integer kilometrage;
    private Long permisId;
    private LocalDate prochaineVignette;
    private LocalDate prochaineVisite;
}
