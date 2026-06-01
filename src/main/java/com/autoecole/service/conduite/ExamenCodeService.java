package com.autoecole.service.conduite;

import com.autoecole.dto.request.ExamenCodeGroupRequest;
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
    public void creerExamen(ExamenCodeGroupRequest request) {
        // --- ÉTAPE 1 : VALIDATIONS DES ENTRÉES ---
        // On vérifie que la liste des élèves n'est pas vide
        if (request.getContratIds() == null || request.getContratIds().isEmpty()) {
            throw new BusinessRuleException("Vous devez sélectionner au moins un élève pour planifier un examen.");
        }

        if (request.getDateExamen() == null || request.getHeureExamen() == null) {
            throw new BusinessRuleException("La date et l'heure de l'examen sont obligatoires.");
        }
        // On vérifie que la date choisie n'est pas dans le passé
        LocalDateTime examDateTime = LocalDateTime.of(request.getDateExamen(), request.getHeureExamen());
        if (examDateTime.isBefore(LocalDateTime.now())) {
            throw new BusinessRuleException("L'examen de code doit être planifié dans le futur (date et heure).");
        }

        FormateurCode currentFormateur = formateurCodeRepository.findById(getCurrentUserId()).orElse(null);

        // --- ÉTAPE 2 : CRÉATION DE L'ENTITÉ PRINCIPALE ---
        // Création de la session globale d'examen dans la base de données
        ExamenCode examen = ExamenCode.builder()
                .dateDebut(examDateTime)
                .centreExamen(request.getCentreExamen() != null && !request.getCentreExamen().isBlank() ? request.getCentreExamen() : "Centre Principal")
                .commentaires(request.getRemarques())
                .formateur(currentFormateur)
                .build();
        examen = examenCodeRepository.save(examen);

        // --- ÉTAPE 3 : CRÉATION DES LIENS (INSCRIPTIONS) ---
        // Boucle pour inscrire chaque contrat (élève) sélectionné à cet examen
        for (Long contratId : request.getContratIds()) {
            Contrat contrat = contratRepository.findById(contratId)
                    .orElseThrow(() -> new ResourceNotFoundException("Contrat", "id", contratId));

            // --- ÉTAPE 4 : VALIDATIONS MÉTIER COMPLEXES ---
            // On vérifie que l'élève n'est pas DÉJÀ inscrit à un autre examen à venir
            Optional<InscriptionExamenCode> last = inscriptionExamenCodeRepository.findFirstByContratIdOrderByDateInscriptionDesc(contratId);
            if (last.isPresent() && last.get().getStatut() == StatutExamenCode.PLANIFIE) {
                throw new BusinessRuleException("L'élève " + contrat.getEleve().getNomComplet() + " a déjà un examen planifié.");
            }

            // On vérifie que l'élève n'a pas DÉJÀ obtenu son code dans le passé
            if (contrat.getStatut() == StatutContrat.CODE_REUSSI || contrat.getStatut() == StatutContrat.CIRCULATION_REUSSIE || contrat.getStatut() == StatutContrat.PARK_REUSSI || contrat.getStatut() == StatutContrat.PERMIS_OBTENU) {
                throw new BusinessRuleException("L'élève " + contrat.getEleve().getNomComplet() + " a déjà réussi son examen de code.");
            }

            // --- ÉTAPE 5 : SAUVEGARDE FINALE ---
            // On enregistre officiellement l'inscription de l'élève à cette session
            InscriptionExamenCode inscription = InscriptionExamenCode.builder()
                    .contrat(contrat)
                    .examenCode(examen)
                    .statut(StatutExamenCode.PLANIFIE)
                    .dateInscription(LocalDateTime.now())
                    .build();
            inscriptionExamenCodeRepository.save(inscription);
        }
    }

    @Transactional
    public void annulerExamen(Long contratId) {
        // --- ÉTAPE 1 : RÉCUPÉRATION ---
        // On cherche la dernière inscription à un examen pour ce contrat
        InscriptionExamenCode lastInscription = inscriptionExamenCodeRepository
                .findFirstByContratIdOrderByDateInscriptionDesc(contratId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscription Examen", "contratId", contratId));

        // --- ÉTAPE 2 : VALIDATION ET MISE À JOUR ---
        // On ne peut annuler que si l'examen est encore à l'état "PLANIFIE"
        if (lastInscription.getStatut() == StatutExamenCode.PLANIFIE) {
            lastInscription.setStatut(StatutExamenCode.ANNULE);
            inscriptionExamenCodeRepository.save(lastInscription);
        }
    }

    @Transactional
    public void enregistrerResultat(ExamenResultRequest request) {
        // --- ÉTAPE 1 : IDENTIFICATION DE L'EXAMEN ---
        // On détermine quel examen doit être mis à jour (soit par son ID direct, soit par le contrat)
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

        // --- ÉTAPE 2 : VALIDATION TEMPORELLE ---
        // Sécurité : On ne peut pas donner de résultat pour un examen qui n'a pas encore commencé
        if (lastInscription.getExamenCode().getDateDebut().isAfter(LocalDateTime.now())) {
            throw new BusinessRuleException("Impossible d'enregistrer un résultat pour un examen qui n'a pas encore eu lieu.");
        }

        Contrat contrat = lastInscription.getContrat();
        
        // --- ÉTAPE 3 : MISE À JOUR DU STATUT (ÉLÈVE ET CONTRAT) ---
        if ("REUSSI".equalsIgnoreCase(request.getResultat())) {
            lastInscription.setStatut(StatutExamenCode.REUSSI);
            contrat.setStatut(StatutContrat.CODE_REUSSI); // Le contrat avance à l'étape suivante !
        } else {
            lastInscription.setStatut(StatutExamenCode.ECHOUE);
            contrat.setStatut(StatutContrat.EN_FORMATION); // L'élève retourne en formation
        }
        
        // --- ÉTAPE 4 : SAUVEGARDE FINALE ---
        inscriptionExamenCodeRepository.save(lastInscription);
        contratRepository.save(contrat);
    }
    @Transactional
    public void modifierExamen(ExamenRequest request) {
        // --- ÉTAPE 1 : RÉCUPÉRATION ---
        InscriptionExamenCode lastInscription = inscriptionExamenCodeRepository
                .findFirstByContratIdOrderByDateInscriptionDesc(request.getContratId())
                .orElseThrow(() -> new ResourceNotFoundException("Inscription Examen", "contratId", request.getContratId()));

        if (lastInscription.getStatut() == StatutExamenCode.PLANIFIE) {
            // --- ÉTAPE 2 : VALIDATIONS MÉTIER (DATE ET HEURE) ---
            if (request.getDateExamen() == null || request.getHeureExamen() == null) {
                throw new BusinessRuleException("La date et l'heure de l'examen sont obligatoires.");
            }
            LocalDateTime examDateTime = LocalDateTime.of(request.getDateExamen(), request.getHeureExamen());
            if (examDateTime.isBefore(LocalDateTime.now())) {
                throw new BusinessRuleException("La nouvelle date de l'examen doit être dans le futur.");
            }
            
            // --- ÉTAPE 3 : MISE À JOUR DE L'ENTITÉ ---
            ExamenCode examen = lastInscription.getExamenCode();
            examen.setDateDebut(examDateTime);
            if (request.getCentreExamen() != null) {
                examen.setCentreExamen(request.getCentreExamen());
            }
            if (request.getRemarques() != null) {
                examen.setCommentaires(request.getRemarques());
            }
            // Sauvegarde de l'examen modifié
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
                        .remarques(ins.getExamenCode().getCommentaires())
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
                        .remarques(ins.getExamenCode().getCommentaires())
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
                        .remarques(ins.getExamenCode().getCommentaires())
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
