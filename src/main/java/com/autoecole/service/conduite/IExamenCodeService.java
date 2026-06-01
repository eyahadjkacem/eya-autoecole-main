package com.autoecole.service.conduite;

import com.autoecole.dto.request.ExamenCodeGroupRequest;
import com.autoecole.dto.request.ExamenRequest;
import com.autoecole.dto.request.ExamenResultRequest;
import com.autoecole.dto.response.ExamenResponse;

import java.util.List;

public interface IExamenCodeService {
    void creerExamen(ExamenCodeGroupRequest request);
    void annulerExamen(Long contratId);
    void enregistrerResultat(ExamenResultRequest request);
    void modifierExamen(ExamenRequest request);
    ExamenResponse getDernierExamen(Long contratId);
    List<ExamenResponse> getHistoriqueExamens(Long contratId);
    List<ExamenResponse> getMesExamensPlanifies();
}
