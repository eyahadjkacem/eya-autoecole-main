package com.autoecole.dto.request;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class ExamenRequest {
    private Long contratId;
    private LocalDateTime dateExamen;
    private String centreExamen;
    private String type; // CONDUITE or PARC
}
