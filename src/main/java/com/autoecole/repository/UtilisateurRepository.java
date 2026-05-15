package com.autoecole.repository;

import com.autoecole.entity.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {
    Optional<Utilisateur> findByCin(String cin);
    Optional<Utilisateur> findByEmail(String email);

    @Query("SELECT u FROM Utilisateur u WHERE u.compte.login = :login")
    Optional<Utilisateur> findByCompteLogin(String login);

    @Query("SELECT u FROM Utilisateur u WHERE u.compte.id = :compteId AND u.email IS NOT NULL AND u.email != ''")
    Optional<Utilisateur> findByCompteIdAndEmailIsNotNull(Long compteId);

    boolean existsByCin(String cin);
    boolean existsByEmail(String email);
}
