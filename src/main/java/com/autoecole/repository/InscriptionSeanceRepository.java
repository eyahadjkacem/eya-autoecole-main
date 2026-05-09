package com.autoecole.repository;

import com.autoecole.entity.InscriptionSeance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InscriptionSeanceRepository extends JpaRepository<InscriptionSeance, Long> {
    List<InscriptionSeance> findByContratId(Long contratId);
    List<InscriptionSeance> findBySeanceCodeId(Long seanceCodeId);
    java.util.Optional<InscriptionSeance> findByContratIdAndSeanceCodeId(Long contratId, Long seanceCodeId);
    void deleteByContratIdAndSeanceCodeId(Long contratId, Long seanceCodeId);
}
