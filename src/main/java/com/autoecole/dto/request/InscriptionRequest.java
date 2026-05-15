package com.autoecole.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class InscriptionRequest {
    @NotBlank(message = "Le prénom est obligatoire")
    private String prenom;

    @NotBlank(message = "Le nom est obligatoire")
    private String nom;

    @NotBlank(message = "Le CIN est obligatoire")
    private String cin;

    private String telephone;

    @Email(message = "L'email doit être valide")
    private String email;

    private LocalDate dateNaissance;
    private String adresse;

    @NotBlank(message = "Le login est obligatoire")
    private String login;

    @NotBlank(message = "Le mot de passe est obligatoire")
    private String motDePasse;

    @NotNull(message = "Le moniteur est obligatoire")
    private Long moniteurId;

    @NotNull(message = "Le permis est obligatoire")
    private Long permisId;

    private BigDecimal tarifSeanceConduite;
    private BigDecimal tarifSeanceCode;
    private BigDecimal avance;
    private Long formateurCodeId;

    private LocalDate dateObtentionPermisB;
    private String numeroPermisB;

    // Champs pour historique (Déjà inscrit)
    private boolean dejaInscrit;
    private BigDecimal soldeInitial;
    private LocalDate dateInscriptionReelle;
    private LocalDate dateDebutContrat;
    private com.autoecole.entity.enums.StatutContrat statutInitial;
    private boolean examenCodeReussi;
    private boolean examenConduiteReussi;
}
