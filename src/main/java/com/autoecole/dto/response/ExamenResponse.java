package com.autoecole.dto.response;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
@Builder
public class ExamenResponse {
    private Long id;
    private Long contratId;
    private String contratNumero;
    private String eleveNom;
    private LocalDate dateExamen;
    private LocalTime heureExamen;
    private String centreExamen;
    private String type;
    private String statut;
    private String formateurNom;
    private String moniteurNom;
    private String remarques;
}
