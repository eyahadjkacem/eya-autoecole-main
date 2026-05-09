package com.autoecole.repository;

import com.autoecole.entity.Contrat;
import com.autoecole.entity.enums.StatutContrat;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ContratRepository extends JpaRepository<Contrat, Long> {
    List<Contrat> findByEleveId(Long eleveId);
    Optional<Contrat> findByNumeroContrat(String numeroContrat);
    Page<Contrat> findByEleveIdAndStatutIn(Long eleveId, List<StatutContrat> statuts, Pageable pageable);
    List<Contrat> findByMoniteurId(Long moniteurId);
    List<Contrat> findByFormateurCodeId(Long formateurCodeId);
    Optional<Contrat> findFirstByEleveIdAndPermisCodeAndStatut(Long eleveId, String permisCode, StatutContrat statut);
}

