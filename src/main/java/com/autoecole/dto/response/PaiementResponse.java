package com.autoecole.dto.response;

import com.autoecole.entity.enums.ModePaiement;
import com.autoecole.entity.enums.StatutPaiement;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
public class PaiementResponse {
    private Long id;
    private BigDecimal montant;
    private LocalDate datePaiement;
    private ModePaiement modePaiement;
    private StatutPaiement statut;
    private String numeroRecu;
    private String remarques;

    private Long eleveId;
    private String eleveNom;
    private Long contratId;
    private String contratNumero;
}
