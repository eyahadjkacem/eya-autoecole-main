package com.autoecole.dto.request;

import java.time.LocalDate;
import java.time.LocalTime;
import lombok.Data;

@Data
public class ExamenRequest {
    private Long contratId;
    private LocalDate dateExamen;
    private LocalTime heureExamen;
    private String centreExamen;
    private String type; // CONDUITE or PARC
    private String remarques;
}
