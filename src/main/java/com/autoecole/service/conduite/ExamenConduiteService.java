package com.autoecole.service.conduite;

import com.autoecole.dto.request.ExamenRequest;
import com.autoecole.dto.request.ExamenResultRequest;
import com.autoecole.dto.response.ExamenResponse;
import com.autoecole.entity.Contrat;
import com.autoecole.entity.ExamenConduite;
import com.autoecole.entity.Moniteur;
import com.autoecole.entity.enums.StatutExamenConduite;
import com.autoecole.entity.enums.TypeExamenConduite;
import com.autoecole.entity.enums.StatutContrat;
import com.autoecole.exception.ResourceNotFoundException;
import com.autoecole.repository.ContratRepository;
import com.autoecole.repository.ExamenConduiteRepository;
import com.autoecole.repository.SeanceConduiteRepository;
import com.autoecole.exception.BusinessRuleException;
import java.time.LocalDateTime;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import com.autoecole.service.utilisateur.INotificationService;
import com.autoecole.repository.MoniteurRepository;
import com.autoecole.security.CustomUserDetails;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExamenConduiteService implements IExamenConduiteService {

    private final ExamenConduiteRepository examenConduiteRepository;
    private final ContratRepository contratRepository;
    private final INotificationService notificationService;
    private final SeanceConduiteRepository seanceRepository;
    private final MoniteurRepository moniteurRepository;

    @Transactional
    public void creerExamen(ExamenRequest request) {
        Contrat contrat = contratRepository.findById(request.getContratId())
                .orElseThrow(() -> new ResourceNotFoundException("Contrat", "id", request.getContratId()));

        if (request.getDateExamen() == null || request.getHeureExamen() == null) {
            throw new BusinessRuleException("La date et l'heure de l'examen sont obligatoires.");
        }
        LocalDateTime examDateTime = LocalDateTime.of(request.getDateExamen(), request.getHeureExamen());
        if (examDateTime.isBefore(LocalDateTime.now())) {
            throw new BusinessRuleException("L'examen doit être planifié dans le futur (date et heure).");
        }

        LocalDateTime examStart = examDateTime;
        LocalDateTime examEnd = examStart.plusHours(1);

        if (contrat.getMoniteur() != null && !seanceRepository.findOverlappingSessionsForMoniteur(contrat.getMoniteur().getId(), examStart, examEnd).isEmpty()) {
            throw new BusinessRuleException("Attention: Le moniteur a déjà une séance planifiée sur ce créneau d'examen.");
        }
        if (contrat.getEleve() != null && !seanceRepository.findOverlappingSessionsForEleve(contrat.getEleve().getId(), examStart, examEnd).isEmpty()) {
            throw new BusinessRuleException("Attention: L'élève a déjà une séance planifiée sur ce créneau d'examen.");
        }

        // Vérification des règles métiers demandées
        TypeExamenConduite type = TypeExamenConduite.valueOf(request.getType());
        StatutContrat statutActuel = contrat.getStatut();

        if (type == TypeExamenConduite.CONDUITE) {
            // Pour planifier une Circulation, il faut avoir réussi le Code
            if (statutActuel == StatutContrat.EN_FORMATION) {
                throw new BusinessRuleException("Impossible de planifier un examen de circulation : l'élève n'a pas encore réussi son examen de code.");
            }
        } else if (type == TypeExamenConduite.PARC) {
            // Pour planifier un Park, il faut avoir réussi la Circulation (règle demandée)
            if (statutActuel != StatutContrat.CIRCULATION_REUSSIE && statutActuel != StatutContrat.PARK_REUSSI && statutActuel != StatutContrat.PERMIS_OBTENU) {
                throw new BusinessRuleException("Impossible de planifier un examen de park : l'élève n'a pas encore réussi son examen de circulation.");
            }
        }

        Moniteur currentMoniteur = moniteurRepository.findById(getCurrentUserId()).orElse(null);

        ExamenConduite examen = ExamenConduite.builder()
                .contrat(contrat)
                .dateExamen(request.getDateExamen())
                .heureExamen(request.getHeureExamen())
                .centreExamen(request.getCentreExamen())
                .type(TypeExamenConduite.valueOf(request.getType()))
                .statut(StatutExamenConduite.PLANIFIE)
                .moniteur(currentMoniteur)
                .build();

        examenConduiteRepository.save(examen);

        if (contrat.getEleve() != null) {
            String dateStr = request.getDateExamen().format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
            String heureStr = request.getHeureExamen().toString();
            notificationService.notifierEleveExamenPlanifie(contrat.getEleve(), dateStr, heureStr, request.getType());
        }
    }

    @Transactional
    public void modifierExamen(Long id, ExamenRequest request) {
        ExamenConduite examen = examenConduiteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Examen", "id", id));

        if (request.getDateExamen() == null || request.getHeureExamen() == null) {
            throw new BusinessRuleException("La date et l'heure de l'examen sont obligatoires.");
        }
        LocalDateTime examDateTime = LocalDateTime.of(request.getDateExamen(), request.getHeureExamen());
        if (examDateTime.isBefore(LocalDateTime.now())) {
            throw new BusinessRuleException("La nouvelle date de l'examen doit être dans le futur.");
        }

        LocalDateTime examStart = examDateTime;
        LocalDateTime examEnd = examStart.plusHours(1);

        if (examen.getContrat().getMoniteur() != null && !seanceRepository.findOverlappingSessionsForMoniteur(examen.getContrat().getMoniteur().getId(), examStart, examEnd).isEmpty()) {
            throw new BusinessRuleException("Attention: Le moniteur a déjà une séance planifiée sur ce créneau d'examen.");
        }
        if (examen.getContrat().getEleve() != null && !seanceRepository.findOverlappingSessionsForEleve(examen.getContrat().getEleve().getId(), examStart, examEnd).isEmpty()) {
            throw new BusinessRuleException("Attention: L'élève a déjà une séance planifiée sur ce créneau d'examen.");
        }

        examen.setDateExamen(request.getDateExamen());
        examen.setHeureExamen(request.getHeureExamen());
        if (request.getCentreExamen() != null) {
            examen.setCentreExamen(request.getCentreExamen());
        }
        examenConduiteRepository.save(examen);

        if (examen.getContrat() != null && examen.getContrat().getEleve() != null) {
            String dateStr = examen.getDateExamen().format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
            String heureStr = examen.getHeureExamen().toString();
            notificationService.notifierEleveExamenModifie(examen.getContrat().getEleve(), dateStr, heureStr);
        }
    }

    @Transactional
    public void annulerExamen(Long id) {
        ExamenConduite examen = examenConduiteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Examen", "id", id));

        examen.setStatut(StatutExamenConduite.ANNULE);
        examenConduiteRepository.save(examen);

        if (examen.getContrat() != null && examen.getContrat().getEleve() != null) {
            String dateStr = examen.getDateExamen().format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
            notificationService.notifierEleveExamenAnnule(examen.getContrat().getEleve(), dateStr);
        }
    }

    @Transactional
    public void enregistrerResultat(ExamenResultRequest request) {
        ExamenConduite examen = examenConduiteRepository.findById(request.getExamenId())
                .orElseThrow(() -> new ResourceNotFoundException("Examen", "id", request.getExamenId()));

        LocalDateTime examDateTime = LocalDateTime.of(examen.getDateExamen(), examen.getHeureExamen());
        if (examDateTime.isAfter(LocalDateTime.now())) {
            throw new BusinessRuleException("Impossible d'enregistrer un résultat pour un examen qui n'a pas encore eu lieu.");
        }

        examen.setStatut(StatutExamenConduite.valueOf(request.getResultat()));
        examen.setCommentaires(request.getCommentaires());
        examenConduiteRepository.save(examen);

        Contrat contrat = examen.getContrat();
        if (contrat != null) {
            if ("REUSSI".equalsIgnoreCase(request.getResultat())) {
                if (examen.getType() == TypeExamenConduite.CONDUITE) {
                    contrat.setStatut(StatutContrat.CIRCULATION_REUSSIE);
                } else if (examen.getType() == TypeExamenConduite.PARC) {
                    contrat.setStatut(StatutContrat.PERMIS_OBTENU);
                    if (contrat.getPermis() != null && "B".equalsIgnoreCase(contrat.getPermis().getCode())) {
                        contrat.getEleve().setDateObtentionPermisB(LocalDate.now());
                    }
                    notificationService.notifierPermisObtenu(contrat.getEleve(), contrat.getPermis().getLibelle());
                }
            } else if ("ECHOUE".equalsIgnoreCase(request.getResultat())) {
                // Si échoué, on revient au statut précédent ou on garde EN_FORMATION
                // Mais ici, on reste en formation pour pouvoir repasser
                if (examen.getType() == TypeExamenConduite.CONDUITE) {
                    contrat.setStatut(StatutContrat.CODE_REUSSI); // Retour après échec circulation
                } else if (examen.getType() == TypeExamenConduite.PARC) {
                    contrat.setStatut(StatutContrat.CIRCULATION_REUSSIE); // Retour après échec park
                }
            }
            contratRepository.save(contrat);
        }

        if (examen.getContrat() != null && examen.getContrat().getEleve() != null) {
            notificationService.notifierEleveExamenResultat(examen.getContrat().getEleve(), request.getResultat());
        }
    }

    public List<ExamenResponse> getPlanifiesForMoniteur(Long moniteurId) {
        return examenConduiteRepository.findByContratMoniteurIdAndStatutOrderByDateExamenAscHeureExamenAsc(moniteurId, StatutExamenConduite.PLANIFIE)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ExamenResponse> getHistorique(Long contratId) {
        return examenConduiteRepository.findByContratIdOrderByDateExamenDescHeureExamenDesc(contratId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private ExamenResponse mapToResponse(ExamenConduite ex) {
        return ExamenResponse.builder()
                .id(ex.getId())
                .contratId(ex.getContrat().getId())
                .contratNumero(ex.getContrat().getNumeroContrat())
                .eleveNom(ex.getContrat().getEleve().getPrenom() + " " + ex.getContrat().getEleve().getNom())
                .dateExamen(ex.getDateExamen())
                .heureExamen(ex.getHeureExamen())
                .centreExamen(ex.getCentreExamen())
                .type(ex.getType() != null ? ex.getType().name() : null)
                .statut(ex.getStatut() != null ? ex.getStatut().name() : null)
                .remarques(ex.getCommentaires())
                .moniteurNom(ex.getMoniteur() != null ? ex.getMoniteur().getPrenom() + " " + ex.getMoniteur().getNom() : null)
                .build();
    }

    private Long getCurrentUserId() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userDetails.getUserId();
    }
}
