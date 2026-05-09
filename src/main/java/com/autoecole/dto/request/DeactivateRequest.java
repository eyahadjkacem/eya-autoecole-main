package com.autoecole.dto.request;

import lombok.Data;

import java.util.Map;

@Data
public class DeactivateRequest {
    // contratId -> replacementMoniteurId  OR  seanceCodeId -> replacementFormateurId
    private Map<Long, Long> reassignments;
}
