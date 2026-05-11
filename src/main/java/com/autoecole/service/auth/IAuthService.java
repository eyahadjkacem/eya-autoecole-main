package com.autoecole.service.auth;

import com.autoecole.dto.request.LoginRequest;
import com.autoecole.dto.response.AuthResponse;

public interface IAuthService {
    AuthResponse login(LoginRequest request);
}
