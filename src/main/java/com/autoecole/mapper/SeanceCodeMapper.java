package com.autoecole.mapper;

import com.autoecole.dto.response.SeanceCodeResponse;
import com.autoecole.entity.SeanceCode;

public class SeanceCodeMapper {

    public static SeanceCodeResponse toResponse(SeanceCode sc, int durationMinutes) {
        if (sc == null) return null;
        return SeanceCodeResponse.builder()
                .id(sc.getId())
                .dateDebut(sc.getDateDebut())
                .dateFin(sc.getDateDebut().plusMinutes(durationMinutes))
                .statut(sc.getStatut())
                .formateurId(sc.getFormateur() != null ? sc.getFormateur().getId() : null)
                .formateurNom(sc.getFormateur() != null ? sc.getFormateur().getPrenom() + " " + sc.getFormateur().getNom() : null)
                .nombreInscrits(sc.getNombreInscrits())
                .capaciteMax(sc.getCapaciteMax() != null ? sc.getCapaciteMax() : 10)
                .build();
    }
}
