package com.autoecole.service.finance;

import com.autoecole.dto.request.PaiementRequest;
import com.autoecole.dto.response.PaiementResponse;

import java.util.List;

public interface IPaiementService {
    List<PaiementResponse> getAll();
    PaiementResponse create(PaiementRequest request);
    PaiementResponse validerPaiement(Long id);
    List<PaiementResponse> getByContrat(Long contratId);
}
