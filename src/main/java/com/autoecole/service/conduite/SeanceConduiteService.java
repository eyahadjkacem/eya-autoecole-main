package com.autoecole.service.conduite;

import com.autoecole.entity.SeanceConduite;
import com.autoecole.entity.enums.StatutPresence;
import com.autoecole.entity.enums.StatutSeance;
import com.autoecole.exception.BusinessRuleException;
import com.autoecole.exception.ResourceNotFoundException;
import com.autoecole.repository.SeanceConduiteRepository;
import com.autoecole.service.statistique.IConfigurationService;
import com.autoecole.service.utilisateur.INotificationService;
import lombok.RequiredArgsConstructor;
import com.autoecole.dto.request.SeanceConduiteRequest;
import com.autoecole.entity.Contrat;
import com.autoecole.repository.ContratRepository;
import com.autoecole.repository.ExamenConduiteRepository;
import com.autoecole.dto.response.SeanceConduiteResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.stream.Collectors;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SeanceConduiteService implements ISeanceConduiteService {

    private final SeanceConduiteRepository seanceRepository;
    private final ContratRepository contratRepository;
    private final IConfigurationService configurationService;
    private final INotificationService notificationService;
    private final ExamenConduiteRepository examenRepository;

    @Transactional
    public void marquerPresence(Long seanceId, StatutPresence statut, Long moniteurId) {
        SeanceConduite seance = seanceRepository.findById(seanceId)
                .orElseThrow(() -> new ResourceNotFoundException("Séance de conduite", "id", seanceId));

        // Security: verify that the moniteur is the one assigned to this session
        if (seance.getContrat() == null || seance.getContrat().getMoniteur() == null || 
            !seance.getContrat().getMoniteur().getId().equals(moniteurId)) {
            throw new BusinessRuleException("Vous n'êtes pas autorisé à marquer la présence pour cette séance");
        }

        if (seance.getDateDebut().isAfter(LocalDateTime.now())) {
            throw new BusinessRuleException("Impossible de marquer la présence pour une séance future.");
        }

        seance.setStatutPresenceEleve(statut);
        seance.setStatut(StatutSeance.TERMINEE);
        seanceRepository.save(seance);
    }

    @Transactional
    public void annulerSeance(Long seanceId, String raison, Long moniteurId) {
        SeanceConduite seance = seanceRepository.findById(seanceId)
                .orElseThrow(() -> new ResourceNotFoundException("Séance de conduite", "id", seanceId));

        if (!seance.getContrat().getMoniteur().getId().equals(moniteurId)) {
            throw new BusinessRuleException("Vous n'êtes pas autorisé à annuler cette séance");
        }

        seance.setStatut(StatutSeance.ANNULEE);
        seance.setRemarques(seance.getRemarques() + " [ANNULATION MONITEUR: " + raison + "]");
        seanceRepository.save(seance);

        if (seance.getContrat() != null && seance.getContrat().getEleve() != null) {
            notificationService.notifierEleveSeanceAnnulee(seance.getContrat().getEleve(), seance.getDateDebut(), raison);
        }
    }

    @Transactional
    public void createSeance(SeanceConduiteRequest request, Long moniteurId) {
        Contrat contrat = contratRepository.findById(request.getContratId())
                .orElseThrow(() -> new ResourceNotFoundException("Contrat", "id", request.getContratId()));

        if (!contrat.getStatut().isActif() || contrat.getMoniteur() == null || !contrat.getMoniteur().getId().equals(moniteurId)) {
            throw new BusinessRuleException("Ce contrat n'est pas actif ou ne vous est pas assigné.");
        }

        int dureeMinutes = configurationService.getEntity().getDureeSeanceConduite();
        LocalDateTime dateDebut = request.getDateDebut();
        if (dateDebut.isBefore(LocalDateTime.now())) {
            throw new BusinessRuleException("La séance doit être planifiée dans le futur.");
        }
        LocalDateTime dateFin = dateDebut.plusMinutes(dureeMinutes);

        // Check for overlaps (Moniteur)
        List<SeanceConduite> overlappingMoniteur = seanceRepository.findOverlappingSessionsForMoniteur(moniteurId, dateDebut, dateFin);
        if (!overlappingMoniteur.isEmpty()) {
            throw new BusinessRuleException("Attention: Vous avez déjà une séance planifiée sur ce créneau horaire.");
        }

        // Check for exams (Moniteur)
        if (!examenRepository.findOverlappingExamsForMoniteur(moniteurId, dateDebut.toLocalDate(), dateDebut.toLocalTime().minusHours(1), dateFin.toLocalTime()).isEmpty()) {
            throw new BusinessRuleException("Attention: Vous avez un examen de conduite planifié sur ce créneau horaire.");
        }

        // Check for overlaps (Eleve)
        List<SeanceConduite> overlappingEleve = seanceRepository.findOverlappingSessionsForEleve(contrat.getEleve().getId(), dateDebut, dateFin);
        if (!overlappingEleve.isEmpty()) {
            throw new BusinessRuleException("Attention: Cet élève a déjà une séance planifiée sur ce créneau horaire.");
        }

        // Check for exams (Eleve)
        if (!examenRepository.findOverlappingExamsForEleve(contrat.getEleve().getId(), dateDebut.toLocalDate(), dateDebut.toLocalTime().minusHours(1), dateFin.toLocalTime()).isEmpty()) {
            throw new BusinessRuleException("Attention: Cet élève a un examen de conduite planifié sur ce créneau horaire.");
        }

        SeanceConduite seance = SeanceConduite.builder()
                .dateDebut(dateDebut)
                .dateFin(dateFin)
                .statut(StatutSeance.PLANIFIEE)
                .contrat(contrat)
                .remarques(request.getRemarques())
                .lieuRendezVous(request.getLieuRendezVous())
                .build();
        seanceRepository.save(seance);

        if (contrat.getEleve() != null) {
            notificationService.notifierEleveSeancePlanifiee(contrat.getEleve(), seance.getDateDebut());
        }
    }

    @Transactional(readOnly = true)
    public List<SeanceConduiteResponse> getUpcomingSessionsForMoniteur(Long moniteurId) {
        return seanceRepository.findUpcomingByMoniteur(moniteurId, java.time.LocalDateTime.now())
                .stream()
                .map(s -> SeanceConduiteResponse.builder()
                        .id(s.getId())
                        .dateDebut(s.getDateDebut())
                        .dateFin(s.getDateFin())
                        .statut(s.getStatut())
                        .remarques(s.getRemarques())
                        .eleveNom(s.getContrat().getEleve().getPrenom() + " " + s.getContrat().getEleve().getNom())
                        .contratId(s.getContrat().getId())
                        .lieuRendezVous(s.getLieuRendezVous())
                        .build())
                .collect(Collectors.toList());
    }
}
