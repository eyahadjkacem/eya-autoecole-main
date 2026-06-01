package com.autoecole.service.conduite;

// Service pour la gestion des séances de code
import com.autoecole.dto.request.PresenceRequest;
import com.autoecole.dto.request.SeanceCodeRequest;
import com.autoecole.dto.response.EleveResponse;
import com.autoecole.dto.response.InscriptionSeanceResponse;
import com.autoecole.dto.response.SeanceCodeResponse;
import com.autoecole.entity.*;
import com.autoecole.entity.enums.StatutPresence;
import com.autoecole.entity.enums.StatutSeance;
import com.autoecole.exception.BusinessRuleException;
import com.autoecole.exception.ResourceNotFoundException;
import com.autoecole.mapper.EleveMapper;
import com.autoecole.mapper.SeanceCodeMapper;
import com.autoecole.repository.*;
import com.autoecole.security.CustomUserDetails;
import com.autoecole.service.statistique.IConfigurationService;
import com.autoecole.service.utilisateur.INotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SeanceCodeService implements ISeanceCodeService {

    private final SeanceCodeRepository seanceCodeRepository;
    private final FormateurCodeRepository formateurCodeRepository;
    private final InscriptionSeanceRepository inscriptionSeanceRepository;
    private final ContratRepository contratRepository;
    private final IConfigurationService configurationService;
    private final EleveRepository eleveRepository;
    private final INotificationService notificationService;

    @Transactional
    public SeanceCodeResponse createSeance(SeanceCodeRequest request) {
        Long formateurId = getCurrentUserId();
        FormateurCode formateur = formateurCodeRepository.findById(formateurId)
                .orElseThrow(() -> new ResourceNotFoundException("FormateurCode", "id", formateurId));

        int dureeMinutes = configurationService.getEntity().getDureeSeanceCode();

        if (request.getDateDebut().isBefore(LocalDateTime.now())) {
            throw new BusinessRuleException("La séance de code doit être planifiée dans le futur (date et heure).");
        }

        SeanceCode seance = SeanceCode.builder()
                .dateDebut(request.getDateDebut())
                .dateFin(request.getDateDebut().plusMinutes(dureeMinutes))
                .statut(StatutSeance.PLANIFIEE)
                .formateur(formateur)
                .capaciteMax(request.getCapaciteMax() != null ? request.getCapaciteMax() : 15)
                .build();

        return SeanceCodeMapper.toResponse(seanceCodeRepository.save(seance), dureeMinutes);
    }

    @Transactional
    public void annulerSeance(Long seanceId) {
        SeanceCode seance = seanceCodeRepository.findById(seanceId)
                .orElseThrow(() -> new ResourceNotFoundException("SeanceCode", "id", seanceId));
        if (!seance.getFormateur().getId().equals(getCurrentUserId())) {
            throw new BusinessRuleException("Vous n'êtes pas autorisé à annuler cette séance");
        }
        if (seance.getStatut() == StatutSeance.TERMINEE) {
            throw new BusinessRuleException("Impossible d'annuler une séance déjà terminée");
        }
        seance.setStatut(StatutSeance.ANNULEE);
        seanceCodeRepository.save(seance);

        if (seance.getInscriptions() != null) {
            seance.getInscriptions().forEach(ins -> {
                if (ins.getContrat() != null && ins.getContrat().getEleve() != null) {
                    notificationService.notifierEleveSeanceCodeAnnulee(ins.getContrat().getEleve(), seance.getDateDebut());
                }
            });
        }
    }

    @Transactional
    public void inscrireEleve(Long seanceId) {
        Long eleveId = getCurrentUserId();
        SeanceCode seance = seanceCodeRepository.findById(seanceId)
                .orElseThrow(() -> new ResourceNotFoundException("SeanceCode", "id", seanceId));

        // Find active contract
        Contrat contrat = contratRepository.findByEleveId(eleveId).stream()
                .filter(c -> c.getStatut() != null && c.getStatut().isActif())
                .findFirst()
                .orElseThrow(() -> new BusinessRuleException("Aucun contrat actif trouvé pour cet élève"));

        if (seance.getDateDebut().isBefore(LocalDateTime.now())) {
            throw new BusinessRuleException("Impossible de s'inscrire à une séance déjà passée ou en cours.");
        }

        // Check if correct trainer
        if (contrat.getFormateurCode() == null || !contrat.getFormateurCode().getId().equals(seance.getFormateur().getId())) {
            throw new BusinessRuleException("Cette séance n'est pas donnée par votre formateur de code");
        }

        // Check capacity
        int capMax = seance.getCapaciteMax() != null ? seance.getCapaciteMax() : 10;
        if (seance.getNombreInscrits() >= capMax) {
            throw new BusinessRuleException("Cette séance est complète (" + capMax + " places)");
        }

        // Check if already registered
        if (inscriptionSeanceRepository.findByContratIdAndSeanceCodeId(contrat.getId(), seanceId).isPresent()) {
            throw new BusinessRuleException("Vous êtes déjà inscrit à cette séance");
        }

        InscriptionSeance inscription = InscriptionSeance.builder()
                .contrat(contrat)
                .seanceCode(seance)
                .dateInscription(LocalDateTime.now())
                .statutPresence(StatutPresence.EN_ATTENTE)
                .build();

        inscriptionSeanceRepository.save(inscription);
    }

    @Transactional
    public void desinscrireEleve(Long seanceId) {
        Long eleveId = getCurrentUserId();
        Contrat contrat = contratRepository.findByEleveId(eleveId).stream()
                .filter(c -> c.getStatut() != null && c.getStatut().isActif())
                .findFirst()
                .orElseThrow(() -> new BusinessRuleException("Aucun contrat actif trouvé"));

        inscriptionSeanceRepository.deleteByContratIdAndSeanceCodeId(contrat.getId(), seanceId);
    }

    @Transactional(readOnly = true)
    public List<SeanceCodeResponse> getSeancesDisponibles() {
        Long eleveId = getCurrentUserId();
        Contrat contrat = contratRepository.findByEleveId(eleveId).stream()
                .filter(c -> c.getStatut() != null && c.getStatut().isActif())
                .findFirst()
                .orElseThrow(() -> new BusinessRuleException("Aucun contrat actif trouvé"));

        if (contrat.getFormateurCode() == null) {
            return List.of();
        }

        Long formateurId = contrat.getFormateurCode().getId();
        int duree = configurationService.getEntity().getDureeSeanceCode();
        return seanceCodeRepository.findByFormateurIdOrderByDateDebutDesc(formateurId).stream()
                .map(s -> SeanceCodeMapper.toResponse(s, duree))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SeanceCodeResponse> getMesInscriptions() {
        Long eleveId = getCurrentUserId();
        Contrat contrat = contratRepository.findByEleveId(eleveId).stream()
                .filter(c -> c.getStatut() != null && c.getStatut().isActif())
                .findFirst()
                .orElseThrow(() -> new BusinessRuleException("Aucun contrat actif trouvé"));

        int duree = configurationService.getEntity().getDureeSeanceCode();
        return inscriptionSeanceRepository.findByContratId(contrat.getId()).stream()
                .map(i -> SeanceCodeMapper.toResponse(i.getSeanceCode(), duree))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SeanceCodeResponse> getMesSeances() {
        Long formateurId = getCurrentUserId();
        int duree = configurationService.getEntity().getDureeSeanceCode();
        return seanceCodeRepository.findByFormateurIdOrderByDateDebutDesc(formateurId).stream()
                .map(s -> SeanceCodeMapper.toResponse(s, duree))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<EleveResponse> getMesElevesAssigned() {
        Long formateurId = getCurrentUserId();
        return eleveRepository.findByFormateurCodeId(formateurId).stream()
                .map(e -> {
                    EleveResponse resp = EleveMapper.toResponse(e);
                    // Find the contract for this formateur
                    e.getContrats().stream()
                            .filter(c -> c.getFormateurCode() != null && c.getFormateurCode().getId().equals(formateurId))
                            .findFirst()
                            .ifPresent(c -> resp.setContratId(c.getId()));
                    return resp;
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<InscriptionSeanceResponse> getInscrits(Long seanceId) {
        SeanceCode seance = seanceCodeRepository.findById(seanceId)
                .orElseThrow(() -> new ResourceNotFoundException("SeanceCode", "id", seanceId));
        
        return seance.getInscriptions().stream()
                .map(i -> InscriptionSeanceResponse.builder()
                        .id(i.getId())
                        .eleve(EleveMapper.toResponse(i.getContrat().getEleve()))
                        .statutPresence(i.getStatutPresence())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional
    public void enregistrerPresences(PresenceRequest request) {
        SeanceCode seance = seanceCodeRepository.findById(request.getSeanceId())
                .orElseThrow(() -> new ResourceNotFoundException("SeanceCode", "id", request.getSeanceId()));
        
        // Security: only the trainer of the session can mark presence
        if (!seance.getFormateur().getId().equals(getCurrentUserId())) {
            throw new BusinessRuleException("Vous n'êtes pas autorisé à marquer les présences pour cette séance");
        }

        if (seance.getDateDebut().isAfter(LocalDateTime.now())) {
            throw new BusinessRuleException("Impossible de marquer les présences pour une séance future.");
        }

        seance.getInscriptions().forEach(inscription -> {
            Long eleveId = inscription.getContrat().getEleve().getId();
            Boolean isPresent = request.getPresences().get(eleveId);
            
            if (isPresent != null) {
                inscription.setStatutPresence(isPresent ? StatutPresence.PRESENT : StatutPresence.ABSENT);
                inscription.setDateMarquage(LocalDateTime.now());
                inscriptionSeanceRepository.save(inscription);
            }
        });
    }

    private Long getCurrentUserId() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userDetails.getUserId();
    }
}
