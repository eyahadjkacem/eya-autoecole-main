package com.autoecole.dto.response;

import com.autoecole.entity.enums.ModePaiement;
import com.autoecole.entity.enums.TypeDepense;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
public class DepenseResponse {
    private Long id;
    private TypeDepense type;
    private BigDecimal montant;
    private LocalDate dateDepense;
    private String description;
    private ModePaiement modePaiement;
    private Long eleveId;
    private String eleveNom;
    private Long contratId;
    private String contratNumero;
}
