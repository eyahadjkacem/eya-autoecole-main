package com.autoecole.repository;

import com.autoecole.entity.Secretaire;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface SecretaireRepository extends JpaRepository<Secretaire, Long> {
    @Query("SELECT s FROM Secretaire s JOIN s.compte c WHERE c.actif = :actif")
    Page<Secretaire> findByCompteActif(@org.springframework.data.repository.query.Param("actif") boolean actif, Pageable pageable);
}
