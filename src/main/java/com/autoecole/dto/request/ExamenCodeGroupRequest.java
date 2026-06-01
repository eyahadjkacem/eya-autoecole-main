package com.autoecole.dto.request;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import lombok.Data;

@Data
public class ExamenCodeGroupRequest {
    private List<Long> contratIds;
    private LocalDate dateExamen;
    private LocalTime heureExamen;
    private String centreExamen;
    private String remarques;
}
