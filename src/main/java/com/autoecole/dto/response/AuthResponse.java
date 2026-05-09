package com.autoecole.dto.response;

import com.autoecole.entity.enums.TypeRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String type;
    private Long userId;
    private String login;
    private String nomComplet;
    private TypeRole role;
}
