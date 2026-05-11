package com.autoecole.service.conduite;

import com.autoecole.dto.request.PresenceRequest;
import com.autoecole.dto.request.SeanceCodeRequest;
import com.autoecole.dto.response.EleveResponse;
import com.autoecole.dto.response.InscriptionSeanceResponse;
import com.autoecole.dto.response.SeanceCodeResponse;

import java.util.List;

public interface ISeanceCodeService {
    SeanceCodeResponse createSeance(SeanceCodeRequest request);
    void annulerSeance(Long seanceId);
    void inscrireEleve(Long seanceId);
    void desinscrireEleve(Long seanceId);
    List<SeanceCodeResponse> getSeancesDisponibles();
    List<SeanceCodeResponse> getMesInscriptions();
    List<SeanceCodeResponse> getMesSeances();
    List<EleveResponse> getMesElevesAssigned();
    List<InscriptionSeanceResponse> getInscrits(Long seanceId);
    void enregistrerPresences(PresenceRequest request);
}
