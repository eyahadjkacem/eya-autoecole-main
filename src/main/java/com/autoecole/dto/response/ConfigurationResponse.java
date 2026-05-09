package com.autoecole.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class ConfigurationResponse {
    private Long id;
    private Integer dureeSeanceConduite;
    private Integer dureeSeanceCode;

    private BigDecimal tarifExamenCode;
    private BigDecimal tarifExamenCirculation;
    private BigDecimal tarifExamenPark;
    private Integer delaiAnnulationHeures;
}
