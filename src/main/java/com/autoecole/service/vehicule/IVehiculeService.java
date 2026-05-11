package com.autoecole.service.vehicule;

import com.autoecole.dto.request.VehiculeRequest;
import com.autoecole.entity.Vehicule;
import com.autoecole.entity.enums.StatutVehicule;

import java.util.List;

public interface IVehiculeService {
    Vehicule getByMoniteur(Long moniteurId);
    List<Vehicule> getAll();
    Vehicule getById(Long id);
    Vehicule create(VehiculeRequest request);
    Vehicule update(Long id, VehiculeRequest request);
    void delete(Long id);
    Vehicule updateStatut(Long id, StatutVehicule statut, String commentaire, Long moniteurId);
}
