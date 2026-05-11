package com.autoecole.service.statistique;

import com.autoecole.dto.request.ConfigurationRequest;
import com.autoecole.dto.response.ConfigurationResponse;
import com.autoecole.entity.ConfigurationSeance;
import com.autoecole.repository.ConfigurationSeanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class ConfigurationService implements IConfigurationService {

    private final ConfigurationSeanceRepository configRepo;

    @Transactional
    public ConfigurationResponse get() {
        ConfigurationSeance config = configRepo.findAll().stream()
                .findFirst()
                .orElseGet(this::createDefaultConfiguration);
        return toResponse(config);
    }

    @Transactional
    public ConfigurationSeance getEntity() {
        return configRepo.findAll().stream()
                .findFirst()
                .orElseGet(this::createDefaultConfiguration);
    }

    private ConfigurationSeance createDefaultConfiguration() {
        ConfigurationSeance config = ConfigurationSeance.builder()
                .dureeSeanceConduite(60)
                .dureeSeanceCode(120)
                .tarifExamenCode(new BigDecimal("75.000"))
                .tarifExamenCirculation(new BigDecimal("100.000"))
                .tarifExamenPark(new BigDecimal("100.000"))
                .delaiAnnulationHeures(24)
                .build();
        return configRepo.save(config);
    }

    @Transactional
    public ConfigurationResponse update(ConfigurationRequest request) {
        ConfigurationSeance config = configRepo.findAll().stream()
                .findFirst()
                .orElseGet(this::createDefaultConfiguration);

        if (request.getDureeSeanceConduite() != null) config.setDureeSeanceConduite(request.getDureeSeanceConduite());
        if (request.getDureeSeanceCode() != null) config.setDureeSeanceCode(request.getDureeSeanceCode());
        if (request.getTarifExamenCode() != null) config.setTarifExamenCode(request.getTarifExamenCode());
        if (request.getTarifExamenCirculation() != null) config.setTarifExamenCirculation(request.getTarifExamenCirculation());
        if (request.getTarifExamenPark() != null) config.setTarifExamenPark(request.getTarifExamenPark());
        if (request.getDelaiAnnulationHeures() != null) config.setDelaiAnnulationHeures(request.getDelaiAnnulationHeures());

        return toResponse(configRepo.save(config));
    }

    private ConfigurationResponse toResponse(ConfigurationSeance c) {
        return ConfigurationResponse.builder()
                .id(c.getId())
                .dureeSeanceConduite(c.getDureeSeanceConduite())
                .dureeSeanceCode(c.getDureeSeanceCode())
                .tarifExamenCode(c.getTarifExamenCode())
                .tarifExamenCirculation(c.getTarifExamenCirculation())
                .tarifExamenPark(c.getTarifExamenPark())
                .delaiAnnulationHeures(c.getDelaiAnnulationHeures())
                .build();
    }
}
