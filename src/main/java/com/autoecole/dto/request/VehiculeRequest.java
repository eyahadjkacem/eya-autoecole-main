package com.autoecole.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

@Data
public class VehiculeRequest {
    @NotBlank(message = "L'immatriculation est obligatoire")
    @Size(max = 30, message = "L'immatriculation ne peut pas dépasser 30 caractères")
    private String immatriculation;

    @NotBlank(message = "La marque est obligatoire")
    @Size(max = 50, message = "La marque ne peut pas dépasser 50 caractères")
    private String marque;

    @Size(max = 50, message = "Le modèle ne peut pas dépasser 50 caractères")
    private String modele;

    private LocalDate dateAchat;

    @PositiveOrZero(message = "Le kilométrage doit être positif ou nul")
    private Integer kilometrage;

    private Long permisId;
    private LocalDate prochaineVignette;
    private LocalDate prochaineVisite;
}
