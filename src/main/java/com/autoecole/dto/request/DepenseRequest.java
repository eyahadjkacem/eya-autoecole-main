package com.autoecole.dto.request;

import com.autoecole.entity.enums.ModePaiement;
import com.autoecole.entity.enums.TypeDepense;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class DepenseRequest {
    @NotNull(message = "Le type de dépense est obligatoire")
    private TypeDepense type;

    @NotNull(message = "Le montant est obligatoire")
    private BigDecimal montant;

    @NotNull(message = "La date est obligatoire")
    private LocalDate dateDepense;

    @NotNull(message = "Le mode de paiement est obligatoire")
    private ModePaiement modePaiement;

    private String description;
}
