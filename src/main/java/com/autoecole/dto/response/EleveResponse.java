package com.autoecole.dto.response;

import com.autoecole.entity.enums.StatutEleve;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class EleveResponse {
    private Long id;
    private String cin;
    private String nom;
    private String prenom;
    private String email;
    private String telephone;
    private LocalDate dateNaissance;
    private String adresse;
    private LocalDate dateInscription;
    private StatutEleve statut;
    private Integer age;
    private Boolean actif;
    private Long contratId;
    private LocalDate dateObtentionPermisB;
    private String login;
}
