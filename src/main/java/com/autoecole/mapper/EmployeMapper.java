package com.autoecole.mapper;

import com.autoecole.dto.response.EmployeResponse;
import com.autoecole.entity.*;

import java.util.stream.Collectors;

public class EmployeMapper {

    private EmployeMapper() {}

    public static EmployeResponse toResponse(Employe employe) {
        EmployeResponse.EmployeResponseBuilder builder = EmployeResponse.builder()
                .id(employe.getId())
                .cin(employe.getCin())
                .nom(employe.getNom())
                .prenom(employe.getPrenom())
                .email(employe.getEmail())
                .telephone(employe.getTelephone())
                .dateNaissance(employe.getDateNaissance())
                .adresse(employe.getAdresse())
                .role(employe.getRole())
                .dateEmbauche(employe.getDateEmbauche())
                .anciennete(employe.calculerAnciennete())
                .actif(employe.getCompte() != null ? employe.getCompte().getActif() : null)
                .login(employe.getCompte() != null ? employe.getCompte().getLogin() : null);

        if (employe instanceof Moniteur moniteur) {
            builder.specialites(
                moniteur.getSpecialites().stream()
                    .map(Permis::getLibelle)
                    .collect(Collectors.toList())
            );
            builder.specialitePermisIds(
                moniteur.getSpecialites().stream()
                    .map(Permis::getId)
                    .collect(Collectors.toList())
            );
            
            // Map current vehicule
            if (moniteur.getAffectationsVehicules() != null && !moniteur.getAffectationsVehicules().isEmpty()) {
                AffectationVehicule latest = moniteur.getAffectationsVehicules().stream()
                    .max(java.util.Comparator.comparing(AffectationVehicule::getDateAffectation))
                    .orElse(null);
                
                if (latest != null) {
                    builder.vehiculeId(latest.getVehicule().getId());
                    builder.vehiculeImmatriculation(latest.getVehicule().getImmatriculation());
                }
            }
        }

        return builder.build();
    }
}
