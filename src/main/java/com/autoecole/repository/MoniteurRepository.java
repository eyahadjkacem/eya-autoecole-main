package com.autoecole.repository;

import com.autoecole.entity.Moniteur;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface MoniteurRepository extends JpaRepository<Moniteur, Long> {
    @Query("SELECT m FROM Moniteur m JOIN m.compte c WHERE c.actif = :actif")
    Page<Moniteur> findByCompteActif(@org.springframework.data.repository.query.Param("actif") boolean actif, Pageable pageable);
}
