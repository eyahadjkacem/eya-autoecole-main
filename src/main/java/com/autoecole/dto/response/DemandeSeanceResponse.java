package com.autoecole.dto.response;

import com.autoecole.entity.enums.StatutDemandeSeance;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class DemandeSeanceResponse {
    private Long id;
    private LocalDateTime dateDemande;
    private LocalDateTime dateSeanceDemandee;
    private StatutDemandeSeance statut;
    private String commentaire;
    private Long eleveId;
    private String eleveNom;
    private String lieuRendezVous;
    private java.math.BigDecimal solde;
}
