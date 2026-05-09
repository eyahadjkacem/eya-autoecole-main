package com.autoecole.dto.request;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class ConfigurationRequest {
    private Integer dureeSeanceConduite;
    private Integer dureeSeanceCode;

    private BigDecimal tarifExamenCode;
    private BigDecimal tarifExamenCirculation;
    private BigDecimal tarifExamenPark;
    private Integer delaiAnnulationHeures;
}
