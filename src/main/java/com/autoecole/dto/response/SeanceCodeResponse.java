package com.autoecole.dto.response;

import com.autoecole.entity.enums.StatutSeance;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeanceCodeResponse {
    private Long id;
    private LocalDateTime dateDebut;
    private LocalDateTime dateFin;
    private StatutSeance statut;
    private Long formateurId;
    private String formateurNom;
    private Integer nombreInscrits;
    private Integer capaciteMax;
}
