package com.autoecole.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class DocumentResponse {
    private Long id;
    private String type;
    private String statut;
    private String commentaireRefus;
    private String nomDoc;
    private Long taille;
    private LocalDate dateUpload;
    private Long eleveId;
}
