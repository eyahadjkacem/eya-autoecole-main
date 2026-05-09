package com.autoecole.repository;

import com.autoecole.entity.AffectationVehicule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AffectationVehiculeRepository extends JpaRepository<AffectationVehicule, Long> {
    List<AffectationVehicule> findByMoniteurId(Long moniteurId);
    List<AffectationVehicule> findByVehiculeId(Long vehiculeId);
}
