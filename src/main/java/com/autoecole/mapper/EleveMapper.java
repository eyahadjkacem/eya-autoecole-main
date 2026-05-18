package com.autoecole.mapper;

import com.autoecole.dto.response.EleveResponse;
import com.autoecole.entity.Eleve;

public class EleveMapper {

    private EleveMapper() {}

    public static EleveResponse toResponse(Eleve eleve) {
        return EleveResponse.builder()
                .id(eleve.getId())
                .cin(eleve.getCin())
                .nom(eleve.getNom())
                .prenom(eleve.getPrenom())
                .email(eleve.getEmail())
                .telephone(eleve.getTelephone())
                .dateNaissance(eleve.getDateNaissance())
                .adresse(eleve.getAdresse())
                .dateInscription(eleve.getDateInscription())
                .statut(eleve.getStatut())
                .age(eleve.getAge())
                .actif(eleve.getCompte() != null ? eleve.getCompte().getActif() : null)
                .dateObtentionPermisB(eleve.getDateObtentionPermisB())
                .login(eleve.getCompte() != null ? eleve.getCompte().getLogin() : null)
                .build();
    }
}
