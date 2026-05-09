package com.autoecole.repository;

import com.autoecole.entity.ExamenCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ExamenCodeRepository extends JpaRepository<ExamenCode, Long> {
    List<ExamenCode> findByDateDebutBetween(LocalDateTime start, LocalDateTime end);
}
