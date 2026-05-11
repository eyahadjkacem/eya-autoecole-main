package com.autoecole.service.auth;

import com.autoecole.dto.request.LoginRequest;
import com.autoecole.dto.response.AuthResponse;
import com.autoecole.entity.Utilisateur;
import com.autoecole.repository.UtilisateurRepository;
import com.autoecole.security.CustomUserDetails;
import com.autoecole.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService implements IAuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UtilisateurRepository utilisateurRepository;

    @Override
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getLogin(), request.getMotDePasse())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String token = jwtTokenProvider.generateToken(authentication);

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        Utilisateur utilisateur = utilisateurRepository.findById(userDetails.getUserId()).orElseThrow();

        // Update last connection time
        utilisateur.getCompte().setDerniereConnexion(LocalDateTime.now());
        utilisateur.getCompte().setTentativesEchouees(0);
        utilisateurRepository.save(utilisateur);

        return AuthResponse.builder()
                .token(token)
                .type("Bearer")
                .userId(utilisateur.getId())
                .login(userDetails.getUsername())
                .nomComplet(utilisateur.getNomComplet())
                .role(userDetails.getRole())
                .build();
    }
}
