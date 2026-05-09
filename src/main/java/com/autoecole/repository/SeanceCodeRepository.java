package com.autoecole.repository;

import com.autoecole.entity.SeanceCode;
import com.autoecole.entity.enums.StatutSeance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SeanceCodeRepository extends JpaRepository<SeanceCode, Long> {
    List<SeanceCode> findByFormateurId(Long formateurId);
    List<SeanceCode> findByFormateurIdAndDateDebutBetween(Long formateurId, LocalDateTime start, LocalDateTime end);
    List<SeanceCode> findByFormateurIdOrderByDateDebutDesc(Long formateurId);
    List<SeanceCode> findByStatutAndDateFinBefore(StatutSeance statut, LocalDateTime dateFin);
}
