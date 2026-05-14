package com.autoecole.repository;

import com.autoecole.entity.Depense;
import com.autoecole.entity.enums.TypeDepense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DepenseRepository extends JpaRepository<Depense, Long> {
    List<Depense> findByContratIdAndType(Long contratId, TypeDepense type);
    List<Depense> findByContratId(Long contratId);
}
