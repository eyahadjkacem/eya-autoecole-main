package com.autoecole.security;

import com.autoecole.entity.Utilisateur;
import com.autoecole.entity.enums.TypeRole;
import com.autoecole.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UtilisateurRepository utilisateurRepository;

    @Override
    public UserDetails loadUserByUsername(String login) throws UsernameNotFoundException {
        Utilisateur utilisateur = utilisateurRepository.findByCompteLogin(login)
                .orElseThrow(() -> new UsernameNotFoundException("Utilisateur non trouvé avec le login: " + login));

        TypeRole role = utilisateur.getCompte().getRoleOverride() != null
                ? utilisateur.getCompte().getRoleOverride()
                : utilisateur.getRole();

        return new CustomUserDetails(
                utilisateur.getId(),
                utilisateur.getCompte().getLogin(),
                utilisateur.getCompte().getMotDePasse(),
                role,
                utilisateur.getCompte().getActif()
        );
    }
}
