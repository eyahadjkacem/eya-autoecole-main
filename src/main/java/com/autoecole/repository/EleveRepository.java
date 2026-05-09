package com.autoecole.repository;

import com.autoecole.entity.Eleve;
import com.autoecole.entity.enums.StatutEleve;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EleveRepository extends JpaRepository<Eleve, Long> {
    Page<Eleve> findByStatut(StatutEleve statut, Pageable pageable);
    Optional<Eleve> findByCin(String cin);
    boolean existsByEmail(String email);
    boolean existsByCin(String cin);
    Page<Eleve> findByNomContainingIgnoreCaseOrPrenomContainingIgnoreCase(String nom, String prenom, Pageable pageable);

    @Query("SELECT DISTINCT e FROM Eleve e JOIN e.contrats c WHERE c.formateurCode.id = :formateurId")
    List<Eleve> findByFormateurCodeId(@Param("formateurId") Long formateurId);

    @Query("SELECT DISTINCT e FROM Eleve e JOIN e.contrats c WHERE c.moniteur.id = :moniteurId")
    List<Eleve> findByMoniteurId(@Param("moniteurId") Long moniteurId);
}

