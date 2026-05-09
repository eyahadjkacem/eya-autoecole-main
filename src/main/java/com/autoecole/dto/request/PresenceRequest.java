package com.autoecole.dto.request;

import lombok.Data;
import java.util.Map;

@Data
public class PresenceRequest {
    private Long seanceId;
    private Map<Long, Boolean> presences; // eleveId -> isPresent
}
