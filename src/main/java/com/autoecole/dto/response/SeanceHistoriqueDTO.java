package com.autoecole.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class SeanceHistoriqueDTO {
    private Long id;
    private LocalDate date;
    private String type; // "CONDUITE" ou "CODE"
    private String statutPresence; // "PRESENT", "ABSENT", "EN_ATTENTE"
    private String statutSeance; // "PLANIFIEE", "TERMINEE", "ANNULEE"
}
