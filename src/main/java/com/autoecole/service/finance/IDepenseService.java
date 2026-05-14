package com.autoecole.service.finance;

import com.autoecole.dto.request.DepenseRequest;
import com.autoecole.dto.request.RemboursementRequest;
import com.autoecole.dto.response.DepenseResponse;

import java.util.List;

public interface IDepenseService {
    List<DepenseResponse> getAll();

    DepenseResponse create(DepenseRequest request);

    DepenseResponse rembourser(RemboursementRequest request);

    List<DepenseResponse> getByContrat(Long contratId);

    void delete(Long id);
}
