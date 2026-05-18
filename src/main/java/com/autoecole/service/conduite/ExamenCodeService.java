package com.autoecole.service.conduite;

import com.autoecole.dto.request.ExamenRequest;
import com.autoecole.dto.request.ExamenResultRequest;
import com.autoecole.dto.response.ExamenResponse;
import com.autoecole.entity.*;
import com.autoecole.entity.enums.StatutContrat;
import com.autoecole.entity.enums.StatutExamenCode;
import com.autoecole.exception.BusinessRuleException;
import com.autoecole.exception.ResourceNotFoundException;
import com.autoecole.repository.*;
import lombok.RequiredArgsConstructor;
import com.autoecole.security.CustomUserDetails;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExamenCodeService implements IExamenCodeService {

    private final ExamenCodeRepository examenCodeRepository;
    private final InscriptionExamenCodeRepository inscriptionExamenCodeRepository;
    private final ContratRepository contratRepository;
    private final FormateurCodeRepository formateurCodeRepository;

    @Transactional
    public void creerExamen(ExamenRequest request) {
        Contrat contrat = contratRepository.findById(request.getContratId())
                .orElseThrow(() -> new ResourceNotFoundException("Contrat", "id", request.getContratId()));

        // Validation: No multiple planned exams
        Optional<InscriptionExamenCode> last = inscriptionExamenCodeRepository.findFirstByContratIdOrderByDateInscriptionDesc(request.getContratId());
        if (last.isPresent() && last.get().getStatut() == StatutExamenCode.PLANIFIE) {
            throw new BusinessRuleException("Un examen est déjà planifié pour ce contrat. Veuillez le modifier ou l'annuler d'abord.");
        }

        if (contrat.getStatut() == StatutContrat.CODE_REUSSI || contrat.getStatut() == StatutContrat.CIRCULATION_REUSSIE || contrat.getStatut() == StatutContrat.PARK_REUSSI || contrat.getStatut() == StatutContrat.PERMIS_OBTENU) {
            throw new BusinessRuleException("Cet élève a déjà réussi son examen de code pour ce contrat.");
        }

        if (request.getDateExamen() == null || request.getHeureExamen() == null) {
            throw new BusinessRuleException("La date et l'heure de l'examen sont obligatoires.");
        }
        LocalDateTime examDateTime = LocalDateTime.of(request.getDateExamen(), request.getHeureExamen());
        if (examDateTime.isBefore(LocalDateTime.now())) {
            throw new BusinessRuleException("L'examen de code doit être planifié dans le futur (date et heure).");
        }

        FormateurCode currentFormateur = formateurCodeRepository.findById(getCurrentUserId()).orElse(null);

        ExamenCode examen = ExamenCode.builder()
                .dateDebut(examDateTime)
                .centreExamen(request.getCentreExamen() != null ? request.getCentreExamen() : "Centre Principal")
                .formateur(currentFormateur)
                .build();
        examen = examenCodeRepository.save(examen);

        InscriptionExamenCode inscription = InscriptionExamenCode.builder()
                .contrat(contrat)
                .examenCode(examen)
                .statut(StatutExamenCode.PLANIFIE)
                .dateInscription(LocalDateTime.now())
                .build();
        inscriptionExamenCodeRepository.save(inscription);
    }

    @Transactional
    public void annulerExamen(Long contratId) {
        InscriptionExamenCode lastInscription = inscriptionExamenCodeRepository
                .findFirstByContratIdOrderByDateInscriptionDesc(contratId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscription Examen", "contratId", contratId));

        if (lastInscription.getStatut() == StatutExamenCode.PLANIFIE) {
            lastInscription.setStatut(StatutExamenCode.ANNULE);
            inscriptionExamenCodeRepository.save(lastInscription);
        }
    }

    @Transactional
    public void enregistrerResultat(ExamenResultRequest request) {
        InscriptionExamenCode lastInscription;
        if (request.getExamenId() != null) {
            lastInscription = inscriptionExamenCodeRepository
                    .findById(request.getExamenId())
                    .orElseThrow(() -> new ResourceNotFoundException("Inscription Examen", "id", request.getExamenId()));
        } else if (request.getContratId() != null) {
            lastInscription = inscriptionExamenCodeRepository
                    .findFirstByContratIdOrderByDateInscriptionDesc(request.getContratId())
                    .orElseThrow(() -> new ResourceNotFoundException("Inscription Examen", "contratId", request.getContratId()));
        } else {
            throw new BusinessRuleException("L'ID de l'examen ou l'ID du contrat est requis.");
        }

        if (lastInscription.getExamenCode().getDateDebut().isAfter(LocalDateTime.now())) {
            throw new BusinessRuleException("Impossible d'enregistrer un résultat pour un examen qui n'a pas encore eu lieu.");
        }

        Contrat contrat = lastInscription.getContrat();
        
        if ("REUSSI".equalsIgnoreCase(request.getResultat())) {
            lastInscription.setStatut(StatutExamenCode.REUSSI);
            contrat.setStatut(StatutContrat.CODE_REUSSI);
        } else {
            lastInscription.setStatut(StatutExamenCode.ECHOUE);
            contrat.setStatut(StatutContrat.EN_FORMATION);
        }
        
        inscriptionExamenCodeRepository.save(lastInscription);
        contratRepository.save(contrat);
    }
    @Transactional
    public void modifierExamen(ExamenRequest request) {
        InscriptionExamenCode lastInscription = inscriptionExamenCodeRepository
                .findFirstByContratIdOrderByDateInscriptionDesc(request.getContratId())
                .orElseThrow(() -> new ResourceNotFoundException("Inscription Examen", "contratId", request.getContratId()));

        if (lastInscription.getStatut() == StatutExamenCode.PLANIFIE) {
            if (request.getDateExamen() == null || request.getHeureExamen() == null) {
                throw new BusinessRuleException("La date et l'heure de l'examen sont obligatoires.");
            }
            LocalDateTime examDateTime = LocalDateTime.of(request.getDateExamen(), request.getHeureExamen());
            if (examDateTime.isBefore(LocalDateTime.now())) {
                throw new BusinessRuleException("La nouvelle date de l'examen doit être dans le futur.");
            }
            ExamenCode examen = lastInscription.getExamenCode();
            examen.setDateDebut(examDateTime);
            if (request.getCentreExamen() != null) {
                examen.setCentreExamen(request.getCentreExamen());
            }
            examenCodeRepository.save(examen);
        }
    }



    public ExamenResponse getDernierExamen(Long contratId) {
        return inscriptionExamenCodeRepository.findFirstByContratIdOrderByDateInscriptionDesc(contratId)
                .map(ins -> ExamenResponse.builder()
                        .id(ins.getId())
                        .dateExamen(ins.getExamenCode().getDateDebut().toLocalDate())
                        .heureExamen(ins.getExamenCode().getDateDebut().toLocalTime())
                        .centreExamen(ins.getExamenCode().getCentreExamen())
                        .statut(ins.getStatut().name())
                        .type("CODE")
                        .contratId(contratId)
                        .formateurNom(ins.getExamenCode().getFormateur() != null ? ins.getExamenCode().getFormateur().getPrenom() + " " + ins.getExamenCode().getFormateur().getNom() : null)
                        .build())
                .orElse(null);
    }

    public List<ExamenResponse> getHistoriqueExamens(Long contratId) {
        return inscriptionExamenCodeRepository.findAllByContratIdOrderByDateInscriptionDesc(contratId).stream()
                .map(ins -> ExamenResponse.builder()
                        .id(ins.getId())
                        .dateExamen(ins.getExamenCode().getDateDebut().toLocalDate())
                        .heureExamen(ins.getExamenCode().getDateDebut().toLocalTime())
                        .centreExamen(ins.getExamenCode().getCentreExamen())
                        .statut(ins.getStatut().name())
                        .type("CODE")
                        .contratId(contratId)
                        .formateurNom(ins.getExamenCode().getFormateur() != null ? ins.getExamenCode().getFormateur().getPrenom() + " " + ins.getExamenCode().getFormateur().getNom() : null)
                        .build())
                .collect(java.util.stream.Collectors.toList());
    }

    public List<ExamenResponse> getMesExamensPlanifies() {
        Long formateurId = getCurrentUserId();
        return inscriptionExamenCodeRepository.findAllByContratFormateurCodeIdAndStatut(formateurId, StatutExamenCode.PLANIFIE).stream()
                .map(ins -> ExamenResponse.builder()
                        .id(ins.getId())
                        .dateExamen(ins.getExamenCode().getDateDebut().toLocalDate())
                        .heureExamen(ins.getExamenCode().getDateDebut().toLocalTime())
                        .centreExamen(ins.getExamenCode().getCentreExamen())
                        .statut(ins.getStatut().name())
                        .type("CODE")
                        .contratId(ins.getContrat().getId())
                        .eleveNom(ins.getContrat().getEleve().getPrenom() + " " + ins.getContrat().getEleve().getNom())
                        .formateurNom(ins.getExamenCode().getFormateur() != null ? ins.getExamenCode().getFormateur().getPrenom() + " " + ins.getExamenCode().getFormateur().getNom() : null)
                        .build())
                .collect(java.util.stream.Collectors.toList());
    }

    private Long getCurrentUserId() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userDetails.getUserId();
    }
}
