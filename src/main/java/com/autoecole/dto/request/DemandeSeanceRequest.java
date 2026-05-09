package com.autoecole.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class DemandeSeanceRequest {
    @NotNull(message = "La date et heure sont obligatoires")
    private LocalDateTime dateSeanceDemandee;

    private String commentaire;
    private String lieuRendezVous;
}
