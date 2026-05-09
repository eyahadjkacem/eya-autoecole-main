package com.autoecole.repository;

import com.autoecole.entity.SeanceConduite;
import com.autoecole.entity.enums.StatutPresence;
import com.autoecole.entity.enums.StatutSeance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SeanceConduiteRepository extends JpaRepository<SeanceConduite, Long> {
    List<SeanceConduite> findByContratId(Long contratId);
    List<SeanceConduite> findByContratIdAndStatutPresenceEleve(Long contratId, StatutPresence statutPresence);

    @Query("SELECT s FROM SeanceConduite s WHERE s.contrat.moniteur.id = :moniteurId AND s.dateDebut BETWEEN :debut AND :fin AND s.statut = :statut")
    List<SeanceConduite> findByMoniteurAndDateRange(Long moniteurId, LocalDateTime debut, LocalDateTime fin, StatutSeance statut);

    List<SeanceConduite> findByContratMoniteurId(Long moniteurId);

    @Query("SELECT s FROM SeanceConduite s WHERE s.contrat.moniteur.id = :moniteurId AND s.statut = 'PLANIFIEE' AND s.dateDebut < :fin AND s.dateFin > :debut")
    List<SeanceConduite> findOverlappingSessionsForMoniteur(Long moniteurId, LocalDateTime debut, LocalDateTime fin);

    @Query("SELECT s FROM SeanceConduite s WHERE s.contrat.eleve.id = :eleveId AND s.statut = 'PLANIFIEE' AND s.dateDebut < :fin AND s.dateFin > :debut")
    List<SeanceConduite> findOverlappingSessionsForEleve(Long eleveId, LocalDateTime debut, LocalDateTime fin);

    @Query("SELECT s FROM SeanceConduite s WHERE s.contrat.moniteur.id = :moniteurId AND s.dateDebut > :now AND s.statut = 'PLANIFIEE'")
    List<SeanceConduite> findUpcomingByMoniteur(Long moniteurId, LocalDateTime now);

    List<SeanceConduite> findByStatutAndDateFinBefore(StatutSeance statut, LocalDateTime dateFin);
}
