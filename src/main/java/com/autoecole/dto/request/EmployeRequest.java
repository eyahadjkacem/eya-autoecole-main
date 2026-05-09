package com.autoecole.dto.request;

import com.autoecole.entity.enums.TypeRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class EmployeRequest {
    @NotBlank(message = "Le CIN est obligatoire")
    private String cin;

    @NotBlank(message = "Le nom est obligatoire")
    private String nom;

    @NotBlank(message = "Le prénom est obligatoire")
    private String prenom;

    @Email(message = "L'email doit être valide")
    private String email;

    private String telephone;
    private LocalDate dateNaissance;
    private String adresse;

    @NotNull(message = "Le rôle est obligatoire")
    private TypeRole role;

    private LocalDate dateEmbauche;

    // Specific to Moniteur
    private List<Long> specialitePermisIds;
    private Long vehiculeId;

    // Specific to FormateurCode
    private Integer nbElevesParSeanceCode;

    @NotBlank(message = "Le login est obligatoire")
    private String login;

    @NotBlank(message = "Le mot de passe est obligatoire")
    private String motDePasse;
}
