package com.autoecole.service.vehicule;

import com.autoecole.dto.request.VehiculeRequest;
import com.autoecole.entity.Vehicule;
import com.autoecole.entity.enums.StatutVehicule;
import com.autoecole.exception.ResourceNotFoundException;
import com.autoecole.repository.PermisRepository;
import com.autoecole.repository.VehiculeRepository;
import com.autoecole.repository.MoniteurRepository;
import com.autoecole.service.utilisateur.INotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class VehiculeService implements IVehiculeService {

    private final VehiculeRepository vehiculeRepository;
    private final PermisRepository permisRepository;
    private final MoniteurRepository moniteurRepository;
    private final com.autoecole.repository.AffectationVehiculeRepository affectationVehiculeRepository;
    private final INotificationService notificationService;

    @Transactional(readOnly = true)
    public Vehicule getByMoniteur(Long moniteurId) {
        List<com.autoecole.entity.AffectationVehicule> affectations = affectationVehiculeRepository.findByMoniteurId(moniteurId);
        if (affectations.isEmpty()) {
            return null;
        }
        // Retourne la dernière affectation (ou la seule)
        return affectations.get(affectations.size() - 1).getVehicule();
    }

    @Transactional(readOnly = true)
    public List<Vehicule> getAll() {
        return vehiculeRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Vehicule getById(Long id) {
        return vehiculeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Véhicule", "id", id));
    }

    @Transactional
    public Vehicule create(VehiculeRequest request) {
        Vehicule vehicule = Vehicule.builder()
                .immatriculation(request.getImmatriculation())
                .marque(request.getMarque())
                .modele(request.getModele())
                .dateAchat(request.getDateAchat())
                .kilometrage(request.getKilometrage())
                .prochaineVignette(request.getProchaineVignette())
                .prochaineVisite(request.getProchaineVisite())
                .statut(StatutVehicule.DISPONIBLE)
                .build();

        if (request.getPermisId() != null) {
            vehicule.setPermis(permisRepository.findById(request.getPermisId())
                    .orElseThrow(() -> new ResourceNotFoundException("Permis", "id", request.getPermisId())));
        }

        return vehiculeRepository.save(vehicule);
    }

    @Transactional
    public Vehicule update(Long id, VehiculeRequest request) {
        Vehicule vehicule = getById(id);

        vehicule.setImmatriculation(request.getImmatriculation());
        vehicule.setMarque(request.getMarque());
        vehicule.setModele(request.getModele());
        vehicule.setDateAchat(request.getDateAchat());
        vehicule.setKilometrage(request.getKilometrage());
        vehicule.setProchaineVignette(request.getProchaineVignette());
        vehicule.setProchaineVisite(request.getProchaineVisite());

        if (request.getPermisId() != null) {
            vehicule.setPermis(permisRepository.findById(request.getPermisId())
                    .orElseThrow(() -> new ResourceNotFoundException("Permis", "id", request.getPermisId())));
        }

        return vehiculeRepository.save(vehicule);
    }

    @Transactional
    public void delete(Long id) {
        Vehicule vehicule = getById(id);
        vehiculeRepository.delete(vehicule);
    }

    @Transactional
    public Vehicule updateStatut(Long id, StatutVehicule statut, String commentaire, Long moniteurId) {
        Vehicule vehicule = getById(id);
        vehicule.setStatut(statut);
        vehicule.setCommentaireStatut(commentaire);
        Vehicule saved = vehiculeRepository.save(vehicule);

        if (statut == StatutVehicule.HORS_SERVICE && moniteurId != null) {
            moniteurRepository.findById(moniteurId).ifPresentOrElse(
                moniteur -> notificationService.notifierAdminVehiculeHorsService(saved, moniteur, commentaire),
                () -> log.warn("⚠️ Impossible d'envoyer la notification Admin: Moniteur avec ID {} non trouvé", moniteurId)
            );
        }

        return saved;
    }
}
