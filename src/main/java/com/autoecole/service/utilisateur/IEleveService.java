package com.autoecole.service.utilisateur;

import com.autoecole.dto.request.EleveRequest;
import com.autoecole.dto.response.EleveResponse;
import com.autoecole.entity.enums.StatutEleve;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface IEleveService {
    Page<EleveResponse> getAllEleves(Pageable pageable);
    Page<EleveResponse> getElevesByStatut(StatutEleve statut, Pageable pageable);
    Page<EleveResponse> searchEleves(String query, Pageable pageable);
    List<EleveResponse> getElevesByFormateurCode(Long formateurId);
    List<EleveResponse> getElevesByMoniteur(Long moniteurId);
    EleveResponse getEleveById(Long id);
    EleveResponse updateEleve(Long id, EleveRequest request);
    void archiverEleve(Long id);
    void reactiverEleve(Long id);
}
