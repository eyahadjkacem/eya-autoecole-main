package com.autoecole.dto.request;

import lombok.Data;

@Data
public class ExamenResultRequest {
    private Long contratId;
    private Long examenId;
    private String resultat; // REUSSI or ECHOUE
    private String commentaires;
}
