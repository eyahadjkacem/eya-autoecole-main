package com.autoecole.repository;

import com.autoecole.entity.FormateurCode;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface FormateurCodeRepository extends JpaRepository<FormateurCode, Long> {
    @Query("SELECT f FROM FormateurCode f JOIN f.compte c WHERE c.actif = :actif")
    Page<FormateurCode> findByCompteActif(@org.springframework.data.repository.query.Param("actif") boolean actif, Pageable pageable);
}
