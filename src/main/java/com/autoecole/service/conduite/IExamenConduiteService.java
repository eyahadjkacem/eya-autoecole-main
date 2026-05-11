package com.autoecole.service.conduite;

import com.autoecole.dto.request.ExamenRequest;
import com.autoecole.dto.request.ExamenResultRequest;
import com.autoecole.dto.response.ExamenResponse;

import java.util.List;

public interface IExamenConduiteService {
    void creerExamen(ExamenRequest request);
    void modifierExamen(Long id, ExamenRequest request);
    void annulerExamen(Long id);
    void enregistrerResultat(ExamenResultRequest request);
    List<ExamenResponse> getPlanifiesForMoniteur(Long moniteurId);
    List<ExamenResponse> getHistorique(Long contratId);
}
