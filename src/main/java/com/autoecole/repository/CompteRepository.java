package com.autoecole.repository;

import com.autoecole.entity.Compte;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CompteRepository extends JpaRepository<Compte, Long> {
    Optional<Compte> findByLogin(String login);
    boolean existsByLogin(String login);
}
