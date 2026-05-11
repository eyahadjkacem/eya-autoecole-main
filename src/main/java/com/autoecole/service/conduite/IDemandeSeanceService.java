package com.autoecole.service.conduite;

import com.autoecole.dto.request.DemandeSeanceRequest;
import com.autoecole.dto.response.DemandeSeanceResponse;

import java.util.List;

public interface IDemandeSeanceService {
    List<DemandeSeanceResponse> getByEleve(Long eleveId);
    DemandeSeanceResponse create(Long eleveId, DemandeSeanceRequest request);
    void annulerParEleve(Long demandeId, Long eleveId);
    void accepterProposition(Long demandeId, Long eleveId);
    void refuserProposition(Long demandeId, Long eleveId);
    List<DemandeSeanceResponse> getDemandesForMoniteur(Long moniteurId);
    void approuverDemande(Long demandeId, Long moniteurId);
    void refuserDemande(Long demandeId, String raison, Long moniteurId);
    void modifierDemande(Long demandeId, DemandeSeanceRequest request, Long moniteurId);
    void validerDemande(Long demandeId, Long moniteurId);
}
