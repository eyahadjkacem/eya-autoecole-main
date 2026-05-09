package com.autoecole.dto.request;

import jakarta.validation.constraints.NotNull;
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
    private BigDecimal tarifSeanceConduite;

    @NotNull(message = "Le tarif séance code est obligatoire")
    private BigDecimal tarifSeanceCode;

    private String conditions;

    private Long formateurCodeId;

    private LocalDate dateObtentionPermisB;
    
    private String numeroPermisB;
}
