package com.autoecole.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeanceConduiteRequest {

    @NotNull(message = "L'ID du contrat est obligatoire")
    private Long contratId;

    @NotNull(message = "La date et l'heure de début sont obligatoires")
    private LocalDateTime dateDebut;

    private String remarques;
    private String lieuRendezVous;
}
