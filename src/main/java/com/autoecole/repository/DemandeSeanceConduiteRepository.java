package com.autoecole.repository;

import com.autoecole.entity.DemandeSeanceConduite;
import com.autoecole.entity.enums.StatutDemandeSeance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DemandeSeanceConduiteRepository extends JpaRepository<DemandeSeanceConduite, Long> {
    List<DemandeSeanceConduite> findByEleveId(Long eleveId);
    List<DemandeSeanceConduite> findByEleveIdAndStatut(Long eleveId, StatutDemandeSeance statut);
    @org.springframework.data.jpa.repository.Query("SELECT d FROM DemandeSeanceConduite d JOIN d.eleve e JOIN e.contrats c WHERE c.moniteur.id = :moniteurId AND d.statut = :statut")
    List<DemandeSeanceConduite> findByMoniteurIdAndStatut(Long moniteurId, StatutDemandeSeance statut);
}
