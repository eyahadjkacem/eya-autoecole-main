package com.autoecole.dto.response;

import com.autoecole.entity.enums.StatutContrat;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
public class ContratResponse {
    private Long id;
    private String numeroContrat;
    private StatutContrat statut;
    private boolean termine;

    // Per-contract tariffs
    private BigDecimal tarifSeanceConduite;
    private BigDecimal tarifSeanceCode;

    // Computed totals
    private int nbSeancesConduite;
    private int nbSeancesCode;
    private int nbSeancesConduiteAbsent;
    private int nbSeancesCodeAbsent;
    private List<LocalDate> datesAbsencesConduite;
    private List<LocalDate> datesAbsencesCode;
    private List<SeanceHistoriqueDTO> historiqueSeances;
    private BigDecimal totalConduite;
    private BigDecimal totalCode;
    private BigDecimal totalExamens;
    private BigDecimal montantTotal;

    // Financial balance
    private BigDecimal totalPaye;
    private BigDecimal totalRembourse;
    private BigDecimal solde;

    private Long eleveId;
    private String eleveNom;
    private String eleveTelephone;
    private String eleveEmail;

    private Long moniteurId;
    private String moniteurNom;

    private Long permisId;
    private String permisLibelle;

    private Long formateurCodeId;
    private String formateurCodeNom;

    private LocalDate dateObtentionPermisB;
    private String numeroPermisB;
    private BigDecimal soldeInitial;
    private LocalDate dateDebutContrat;
}
