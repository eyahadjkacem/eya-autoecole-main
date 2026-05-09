package com.autoecole.repository;

import com.autoecole.entity.ConfigurationSeance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ConfigurationSeanceRepository extends JpaRepository<ConfigurationSeance, Long> {
}
