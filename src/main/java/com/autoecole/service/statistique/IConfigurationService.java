package com.autoecole.service.statistique;

import com.autoecole.dto.request.ConfigurationRequest;
import com.autoecole.dto.response.ConfigurationResponse;
import com.autoecole.entity.ConfigurationSeance;

public interface IConfigurationService {
    ConfigurationResponse get();
    ConfigurationSeance getEntity();
    ConfigurationResponse update(ConfigurationRequest request);
}
