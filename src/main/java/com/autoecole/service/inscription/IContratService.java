package com.autoecole.service.inscription;

import com.autoecole.dto.request.ContratRequest;
import com.autoecole.dto.response.ContratResponse;
import com.autoecole.entity.Eleve;
import com.autoecole.entity.Permis;
import com.autoecole.entity.enums.StatutContrat;

import java.time.LocalDate;
import java.util.List;

public interface IContratService {
    List<ContratResponse> getAll();
    List<ContratResponse> getByEleve(Long eleveId);
    List<ContratResponse> getContratsByMoniteur(Long moniteurId);
    List<ContratResponse> getContratsByFormateurCode(Long formateurId);
    ContratResponse getById(Long id);
    ContratResponse create(ContratRequest request);
    ContratResponse update(Long id, ContratRequest request);
    void terminate(Long id);
    void archive(Long id);
    ContratResponse updateStatut(Long id, StatutContrat nouveauStatut);
    LocalDate getDateObtentionPermisB(Eleve eleve);
    void validateNouveauContrat(Eleve eleve, Permis permis, LocalDate dateSaisiePermisB);
    java.math.BigDecimal calculateSolde(Long contratId);
}
