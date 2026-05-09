package com.autoecole.dto.response;

import com.autoecole.entity.enums.TypeRole;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
public class EmployeResponse {
    private Long id;
    private String cin;
    private String nom;
    private String prenom;
    private String email;
    private String telephone;
    private LocalDate dateNaissance;
    private String adresse;
    private TypeRole role;
    private LocalDate dateEmbauche;
    private Integer anciennete;
    private Boolean actif;

    // Moniteur specific
    private List<String> specialites;
    private Long vehiculeId;
    private String vehiculeImmatriculation;

    // FormateurCode specific
    private Integer nbElevesParSeanceCode;
}
