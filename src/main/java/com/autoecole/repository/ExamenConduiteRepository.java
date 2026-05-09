package com.autoecole.repository;

import com.autoecole.entity.ExamenConduite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;


import com.autoecole.entity.enums.TypeExamenConduite;
import java.util.Optional;

@Repository
public interface ExamenConduiteRepository extends JpaRepository<ExamenConduite, Long> {
    List<ExamenConduite> findByContratIdOrderByDateExamenDescHeureExamenDesc(Long contratId);
    
    List<ExamenConduite> findByContratMoniteurIdAndStatutOrderByDateExamenAscHeureExamenAsc(Long moniteurId, com.autoecole.entity.enums.StatutExamenConduite statut);
    
    Optional<ExamenConduite> findFirstByContratIdAndTypeOrderByDateExamenDescHeureExamenDesc(Long contratId, TypeExamenConduite type);
    List<ExamenConduite> findByContratId(Long contratId);
    List<ExamenConduite> findByDateExamenBetween(java.time.LocalDate start, java.time.LocalDate end);

    @Query("SELECT e FROM ExamenConduite e WHERE e.contrat.moniteur.id = :moniteurId " +
           "AND e.statut = 'PLANIFIE' " +
           "AND e.dateExamen = :date " +
           "AND e.heureExamen < :heureFin AND e.heureExamen > :heureDebutSeuil")
    List<ExamenConduite> findOverlappingExamsForMoniteur(
            @org.springframework.data.repository.query.Param("moniteurId") Long moniteurId, 
            @org.springframework.data.repository.query.Param("date") java.time.LocalDate date, 
            @org.springframework.data.repository.query.Param("heureDebutSeuil") java.time.LocalTime heureDebutSeuil, 
            @org.springframework.data.repository.query.Param("heureFin") java.time.LocalTime heureFin);

    @Query("SELECT e FROM ExamenConduite e WHERE e.contrat.eleve.id = :eleveId " +
           "AND e.statut = 'PLANIFIE' " +
           "AND e.dateExamen = :date " +
           "AND e.heureExamen < :heureFin AND e.heureExamen > :heureDebutSeuil")
    List<ExamenConduite> findOverlappingExamsForEleve(
            @org.springframework.data.repository.query.Param("eleveId") Long eleveId, 
            @org.springframework.data.repository.query.Param("date") java.time.LocalDate date, 
            @org.springframework.data.repository.query.Param("heureDebutSeuil") java.time.LocalTime heureDebutSeuil, 
            @org.springframework.data.repository.query.Param("heureFin") java.time.LocalTime heureFin);
}
