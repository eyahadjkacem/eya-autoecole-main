package com.autoecole.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ContratRequest {
    @NotNull(message = "L'élève est obligatoire")
    private Long eleveId;

    @NotNull(message = "Le moniteur est obligatoire")
    private Long moniteurId;

    @NotNull(message = "Le type de permis est obligatoire")
    private Long permisId;

    @NotNull(message = "Le tarif séance conduite est obligatoire")
    @PositiveOrZero(message = "Le tarif doit être positif ou nul")
    private BigDecimal tarifSeanceConduite;

    @NotNull(message = "Le tarif séance code est obligatoire")
    @PositiveOrZero(message = "Le tarif doit être positif ou nul")
    private BigDecimal tarifSeanceCode;

    private Long formateurCodeId;

    private LocalDate dateObtentionPermisB;

    private BigDecimal soldeInitial;
    private LocalDate dateDebutContrat;
    private com.autoecole.entity.enums.StatutContrat statut;
}
