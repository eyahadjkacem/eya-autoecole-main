package com.autoecole.service.conduite;

import com.autoecole.dto.request.SeanceConduiteRequest;
import com.autoecole.dto.response.SeanceConduiteResponse;
import com.autoecole.entity.enums.StatutPresence;

import java.util.List;

public interface ISeanceConduiteService {
    void marquerPresence(Long seanceId, StatutPresence statut, Long moniteurId);
    void annulerSeance(Long seanceId, String raison, Long moniteurId);
    void createSeance(SeanceConduiteRequest request, Long moniteurId);
    List<SeanceConduiteResponse> getUpcomingSessionsForMoniteur(Long moniteurId);
}
