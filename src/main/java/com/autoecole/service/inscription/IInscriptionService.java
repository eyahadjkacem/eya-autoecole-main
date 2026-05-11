package com.autoecole.service.inscription;

import com.autoecole.dto.request.InscriptionRequest;
import com.autoecole.dto.response.EleveResponse;

public interface IInscriptionService {
    EleveResponse inscrireEleve(InscriptionRequest request);
}
