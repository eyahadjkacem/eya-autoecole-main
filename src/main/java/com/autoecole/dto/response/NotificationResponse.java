package com.autoecole.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class NotificationResponse {
    private Long id;
    private String titre;
    private String message;
    private boolean lu;
    private boolean emailEnvoye;
    private LocalDateTime dateCreation;
}
