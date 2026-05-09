package com.autoecole.dto.response;

import com.autoecole.entity.enums.StatutPresence;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class InscriptionSeanceResponse {
    private Long id;
    private EleveResponse eleve;
    private StatutPresence statutPresence;
}
