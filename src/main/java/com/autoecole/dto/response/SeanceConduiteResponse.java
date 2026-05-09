package com.autoecole.dto.response;

import com.autoecole.entity.enums.StatutSeance;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class SeanceConduiteResponse {
    private Long id;
    private LocalDateTime dateDebut;
    private LocalDateTime dateFin;
    private StatutSeance statut;
    private String remarques;
    private String eleveNom;
    private Long contratId;
    private String lieuRendezVous;
}
