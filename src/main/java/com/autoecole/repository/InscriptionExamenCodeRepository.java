package com.autoecole.repository;

import com.autoecole.entity.InscriptionExamenCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InscriptionExamenCodeRepository extends JpaRepository<InscriptionExamenCode, Long> {
    List<InscriptionExamenCode> findByContratId(Long contratId);
    List<InscriptionExamenCode> findByExamenCodeId(Long examenCodeId);
    Optional<InscriptionExamenCode> findFirstByContratIdOrderByDateInscriptionDesc(Long contratId);
    List<InscriptionExamenCode> findAllByContratIdOrderByDateInscriptionDesc(Long contratId);
    List<InscriptionExamenCode> findAllByContratFormateurCodeIdAndStatut(Long formateurId, com.autoecole.entity.enums.StatutExamenCode statut);
}
