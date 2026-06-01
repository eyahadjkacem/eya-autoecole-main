package com.autoecole.dto.request;

import com.autoecole.entity.enums.ModePaiement;
import com.autoecole.entity.enums.StatutPaiement;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class PaiementRequest {
    @NotNull(message = "L'élève est obligatoire")
    private Long eleveId;

    @NotNull(message = "Le contrat est obligatoire")
    private Long contratId;

    @NotNull(message = "Le montant est obligatoire")
    @Positive(message = "Le montant doit être positif")
    private BigDecimal montant;

    @NotNull(message = "Le mode de paiement est obligatoire")
    private ModePaiement modePaiement;

    private StatutPaiement statut; // Optionnel, par défaut géré par le service

    @Size(max = 500, message = "Les remarques ne peuvent pas dépasser 500 caractères")
    private String remarques;
}
