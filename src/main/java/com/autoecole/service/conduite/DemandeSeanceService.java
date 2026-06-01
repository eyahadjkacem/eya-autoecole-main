package com.autoecole.service.conduite;

import com.autoecole.dto.request.DemandeSeanceRequest;
import com.autoecole.dto.response.DemandeSeanceResponse;
import com.autoecole.entity.Contrat;
import com.autoecole.entity.DemandeSeanceConduite;
import com.autoecole.entity.Eleve;
import com.autoecole.entity.SeanceConduite;
import com.autoecole.entity.enums.StatutDemandeSeance;
import com.autoecole.entity.enums.StatutSeance;
import com.autoecole.entity.enums.StatutPresence;
import com.autoecole.exception.BusinessRuleException;
import com.autoecole.exception.ResourceNotFoundException;
import com.autoecole.repository.ContratRepository;
import com.autoecole.repository.DemandeSeanceConduiteRepository;
import com.autoecole.repository.EleveRepository;
import com.autoecole.repository.SeanceConduiteRepository;
import com.autoecole.repository.ExamenConduiteRepository;
import com.autoecole.service.statistique.IConfigurationService;
import com.autoecole.service.utilisateur.INotificationService;
import com.autoecole.service.inscription.IContratService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DemandeSeanceService implements IDemandeSeanceService {

    private final DemandeSeanceConduiteRepository demandeRepository;
    private final EleveRepository eleveRepository;
    private final SeanceConduiteRepository seanceRepository;
    private final ContratRepository contratRepository;
    private final IConfigurationService configurationService;
    private final INotificationService notificationService;
    private final ExamenConduiteRepository examenRepository;
    private final IContratService contratService;

    // ────────────────────────────────────────────────────────────────────────────
    // ÉLÈVE: Consulter ses demandes
    // ────────────────────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<DemandeSeanceResponse> getByEleve(Long eleveId) {
        return demandeRepository.findByEleveId(eleveId).stream().map(this::toResponse).toList();
    }

    // ────────────────────────────────────────────────────────────────────────────
    // ÉLÈVE: Créer une demande  →  statut = EN_ATTENTE
    // ────────────────────────────────────────────────────────────────────────────

    @Transactional
    public DemandeSeanceResponse create(Long eleveId, DemandeSeanceRequest request) {
        Eleve eleve = eleveRepository.findById(eleveId)
                .orElseThrow(() -> new ResourceNotFoundException("Élève", "id", eleveId));

        // --- ÉTAPE 1 : VALIDATION DE LA DATE ---
        // On s'assure que l'élève ne demande pas une séance dans le passé
        if (request.getDateSeanceDemandee().isBefore(LocalDateTime.now())) {
            throw new BusinessRuleException("La date demandée doit être dans le futur");
        }

        int duree = configurationService.getEntity().getDureeSeanceConduite();
        LocalDateTime dateDebut = request.getDateSeanceDemandee();
        LocalDateTime dateFin = dateDebut.plusMinutes(duree);

        // --- ÉTAPE 2 : VÉRIFICATION DES DISPONIBILITÉS DE L'ÉLÈVE ---
        // On vérifie que l'élève n'a pas déjà un cours de conduite ou un examen à la même heure
        List<SeanceConduite> overlappingEleve = seanceRepository.findOverlappingSessionsForEleve(eleveId, dateDebut, dateFin);
        if (!overlappingEleve.isEmpty()) {
            throw new BusinessRuleException("Attention: Vous avez déjà une séance planifiée sur ce créneau horaire.");
        }

        // Check for exams (Eleve)
        if (!examenRepository.findOverlappingExamsForEleve(eleveId, dateDebut.toLocalDate(), dateDebut.toLocalTime().minusHours(1), dateFin.toLocalTime()).isEmpty()) {
            throw new BusinessRuleException("Attention: Vous avez un examen de conduite planifié sur ce créneau horaire.");
        }

        // Find assigned moniteur to check their availability
        Contrat activeContrat = contratRepository.findByEleveId(eleveId).stream()
                .filter(c -> c.getStatut().isActif() && c.getMoniteur() != null)
                .findFirst()
                .orElse(null);

        // --- ÉTAPE 3 : VÉRIFICATION DES DISPONIBILITÉS DU MONITEUR ---
        // Si l'élève a un moniteur assigné, on vérifie que ce dernier est libre (pas d'autre cours ni d'examen)
        if (activeContrat != null && activeContrat.getMoniteur() != null) {
            List<SeanceConduite> overlappingMoniteur = seanceRepository.findOverlappingSessionsForMoniteur(activeContrat.getMoniteur().getId(), dateDebut, dateFin);
            if (!overlappingMoniteur.isEmpty()) {
                throw new BusinessRuleException("Attention: Le moniteur n'est pas disponible sur ce créneau horaire.");
            }
            // Check for moniteur exams
            if (!examenRepository.findOverlappingExamsForMoniteur(activeContrat.getMoniteur().getId(), dateDebut.toLocalDate(), dateDebut.toLocalTime().minusHours(1), dateFin.toLocalTime()).isEmpty()) {
                throw new BusinessRuleException("Attention: Le moniteur a un examen de conduite planifié sur ce créneau horaire.");
            }
        }

        // --- ÉTAPE 4 : RÈGLE MÉTIER (MAX 3 DEMANDES EN ATTENTE) ---
        // Pour éviter le spam, un élève ne peut pas faire plus de 3 demandes simultanées non traitées
        long pendingCount = demandeRepository.findByEleveIdAndStatut(eleveId, StatutDemandeSeance.EN_ATTENTE).size();
        if (pendingCount >= 3) {
            throw new BusinessRuleException("Vous avez déjà 3 demandes en attente. Attendez qu'elles soient traitées.");
        }

        // --- ÉTAPE 5 : CRÉATION DE LA DEMANDE ---
        // Toutes les validations sont passées, on crée la demande avec le statut EN_ATTENTE
        DemandeSeanceConduite demande = DemandeSeanceConduite.builder()
                .dateSeanceDemandee(request.getDateSeanceDemandee())
                .commentaire(request.getCommentaire())
                .lieuRendezVous(request.getLieuRendezVous())
                .statut(StatutDemandeSeance.EN_ATTENTE)
                .eleve(eleve)
                .build();

        DemandeSeanceConduite saved = demandeRepository.save(demande);

        // --- ÉTAPE 6 : COMMUNICATION ---
        // On envoie une notification en temps réel au moniteur pour l'avertir de la demande
        contratRepository.findByEleveId(eleveId).stream()
                .filter(c -> c.getStatut().isActif() && c.getMoniteur() != null)
                .findFirst()
                .ifPresent(c -> notificationService.notifierMoniteurDemandeRecue(c.getMoniteur(), eleve, saved.getDateSeanceDemandee()));

        return toResponse(saved);
    }

    // ────────────────────────────────────────────────────────────────────────────
    // ÉLÈVE: Annuler sa propre demande  →  statut = ANNULEE_PAR_ELEVE
    // ────────────────────────────────────────────────────────────────────────────

    @Transactional
    public void annulerParEleve(Long demandeId, Long eleveId) {
        DemandeSeanceConduite demande = demandeRepository.findById(demandeId)
                .orElseThrow(() -> new ResourceNotFoundException("Demande", "id", demandeId));

        if (!demande.getEleve().getId().equals(eleveId)) {
            throw new BusinessRuleException("Vous n'êtes pas autorisé à annuler cette demande");
        }

        if (demande.getStatut() != StatutDemandeSeance.EN_ATTENTE && demande.getStatut() != StatutDemandeSeance.MODIFIEE) {
            throw new BusinessRuleException("Seules les demandes en attente ou modifiées peuvent être annulées");
        }

        demande.setStatut(StatutDemandeSeance.ANNULEE_PAR_ELEVE);
        demandeRepository.save(demande);
    }

    // ────────────────────────────────────────────────────────────────────────────
    // ÉLÈVE: Accepter une proposition de modification  →  statut = ACCEPTEE_PAR_ELEVE + séance créée
    // ────────────────────────────────────────────────────────────────────────────

    @Transactional
    public void accepterProposition(Long demandeId, Long eleveId) {
        DemandeSeanceConduite demande = demandeRepository.findById(demandeId)
                .orElseThrow(() -> new ResourceNotFoundException("Demande", "id", demandeId));

        if (!demande.getEleve().getId().equals(eleveId)) {
            throw new BusinessRuleException("Vous n'êtes pas autorisé à agir sur cette demande");
        }

        if (demande.getStatut() != StatutDemandeSeance.MODIFIEE) {
            throw new BusinessRuleException("Cette demande n'a pas été modifiée par le moniteur");
        }

        // Find the active contract with the moniteur
        Contrat contrat = contratRepository.findByEleveId(eleveId).stream()
                .filter(c -> c.getStatut().isActif() && c.getMoniteur() != null)
                .findFirst()
                .orElseThrow(() -> new BusinessRuleException("Aucun contrat actif trouvé"));

        int duree = configurationService.getEntity().getDureeSeanceConduite();
        LocalDateTime dateDebut = demande.getDateSeanceDemandee();
        
        if (dateDebut.isBefore(LocalDateTime.now())) {
            throw new BusinessRuleException("La date de cette proposition est déjà passée. Veuillez demander une nouvelle séance.");
        }
        
        LocalDateTime dateFin = dateDebut.plusMinutes(duree);

        // Double check for overlaps before creating session
        if (!seanceRepository.findOverlappingSessionsForEleve(eleveId, dateDebut, dateFin).isEmpty()) {
            throw new BusinessRuleException("L'élève a déjà une séance sur ce créneau.");
        }
        if (!seanceRepository.findOverlappingSessionsForMoniteur(contrat.getMoniteur().getId(), dateDebut, dateFin).isEmpty()) {
            throw new BusinessRuleException("Le moniteur a déjà une séance sur ce créneau.");
        }
        if (!examenRepository.findOverlappingExamsForEleve(eleveId, dateDebut.toLocalDate(), dateDebut.toLocalTime().minusHours(1), dateFin.toLocalTime()).isEmpty()) {
            throw new BusinessRuleException("L'élève a un examen sur ce créneau.");
        }
        if (!examenRepository.findOverlappingExamsForMoniteur(contrat.getMoniteur().getId(), dateDebut.toLocalDate(), dateDebut.toLocalTime().minusHours(1), dateFin.toLocalTime()).isEmpty()) {
            throw new BusinessRuleException("Le moniteur a un examen sur ce créneau.");
        }

        demande.setStatut(StatutDemandeSeance.ACCEPTEE_PAR_ELEVE);
        demandeRepository.save(demande);

        // Create the driving session with the proposed date
        SeanceConduite seance = SeanceConduite.builder()
                .dateDebut(dateDebut)
                .dateFin(dateFin)
                .statut(StatutSeance.PLANIFIEE)
                .statutPresenceEleve(StatutPresence.EN_ATTENTE)
                .contrat(contrat)
                .remarques(demande.getCommentaire())
                .lieuRendezVous(demande.getLieuRendezVous())
                .build();
        seanceRepository.save(seance);

        // Notify moniteur
        if (contrat.getMoniteur() != null) {
            notificationService.notifierMoniteurPropositionAcceptee(contrat.getMoniteur(), demande.getEleve(), demande.getDateSeanceDemandee());
        }
    }

    // ────────────────────────────────────────────────────────────────────────────
    // ÉLÈVE: Refuser une proposition de modification  →  statut = REFUSEE
    // ────────────────────────────────────────────────────────────────────────────

    @Transactional
    public void refuserProposition(Long demandeId, Long eleveId) {
        DemandeSeanceConduite demande = demandeRepository.findById(demandeId)
                .orElseThrow(() -> new ResourceNotFoundException("Demande", "id", demandeId));

        if (!demande.getEleve().getId().equals(eleveId)) {
            throw new BusinessRuleException("Vous n'êtes pas autorisé à agir sur cette demande");
        }

        if (demande.getStatut() != StatutDemandeSeance.MODIFIEE) {
            throw new BusinessRuleException("Cette demande n'a pas été modifiée par le moniteur");
        }

        demande.setStatut(StatutDemandeSeance.REFUSEE);
        demande.setCommentaire((demande.getCommentaire() != null ? demande.getCommentaire() : "") + " [REFUS PAR ÉLÈVE]");
        demandeRepository.save(demande);

        // Notify moniteur
        contratRepository.findByEleveId(eleveId).stream()
                .filter(c -> c.getStatut().isActif() && c.getMoniteur() != null)
                .findFirst()
                .ifPresent(c -> notificationService.notifierMoniteurPropositionRefusee(c.getMoniteur(), demande.getEleve(), demande.getDateSeanceDemandee()));
    }

    // ────────────────────────────────────────────────────────────────────────────
    // MONITEUR: Consulter les demandes en attente
    // ────────────────────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<DemandeSeanceResponse> getDemandesForMoniteur(Long moniteurId) {
        return demandeRepository.findByMoniteurIdAndStatut(moniteurId, StatutDemandeSeance.EN_ATTENTE)
                .stream().map(this::toResponse).toList();
    }

    // ────────────────────────────────────────────────────────────────────────────
    // MONITEUR: Approuver la demande  →  statut = APPROUVEE + séance créée
    // ────────────────────────────────────────────────────────────────────────────

    @Transactional
    public void approuverDemande(Long demandeId, Long moniteurId) {
        DemandeSeanceConduite demande = demandeRepository.findById(demandeId)
                .orElseThrow(() -> new ResourceNotFoundException("Demande", "id", demandeId));

        // --- ÉTAPE 1 : VÉRIFICATION DU CONTRAT ET DES DROITS ---
        // On vérifie que c'est bien LE moniteur de cet élève qui essaie d'approuver
        Contrat contrat = contratRepository.findByEleveId(demande.getEleve().getId()).stream()
                .filter(c -> c.getStatut().isActif() && c.getMoniteur() != null && c.getMoniteur().getId().equals(moniteurId))
                .findFirst()
                .orElseThrow(() -> new BusinessRuleException("L'élève n'a pas de contrat actif avec vous"));

        int duree = configurationService.getEntity().getDureeSeanceConduite();
        LocalDateTime dateDebut = demande.getDateSeanceDemandee();
        LocalDateTime dateFin = dateDebut.plusMinutes(duree);

        // --- ÉTAPE 2 : VÉRIFICATION DES DISPONIBILITÉS (CONFLITS) ---
        // Ultime vérification : on s'assure que le créneau est toujours libre pour les deux (au cas où il a été pris entre temps)
        if (!seanceRepository.findOverlappingSessionsForMoniteur(moniteurId, dateDebut, dateFin).isEmpty()) {
            throw new BusinessRuleException("Vous avez déjà une séance planifiée sur ce créneau.");
        }
        if (!seanceRepository.findOverlappingSessionsForEleve(demande.getEleve().getId(), dateDebut, dateFin).isEmpty()) {
            throw new BusinessRuleException("L'élève a déjà une séance planifiée sur ce créneau.");
        }
        if (!examenRepository.findOverlappingExamsForMoniteur(moniteurId, dateDebut.toLocalDate(), dateDebut.toLocalTime().minusHours(1), dateFin.toLocalTime()).isEmpty()) {
            throw new BusinessRuleException("Vous avez un examen planifié sur ce créneau.");
        }
        if (!examenRepository.findOverlappingExamsForEleve(demande.getEleve().getId(), dateDebut.toLocalDate(), dateDebut.toLocalTime().minusHours(1), dateFin.toLocalTime()).isEmpty()) {
            throw new BusinessRuleException("L'élève a un examen planifié sur ce créneau.");
        }

        // --- ÉTAPE 3 : MISE À JOUR DU STATUT DE LA DEMANDE ---
        demande.setStatut(StatutDemandeSeance.APPROUVEE);
        demandeRepository.save(demande);

        // --- ÉTAPE 4 : CRÉATION OFFICIELLE DE LA SÉANCE DE CONDUITE ---
        // La demande étant acceptée, on génère la véritable séance qui apparaîtra dans les plannings
        SeanceConduite seance = SeanceConduite.builder()
                .dateDebut(dateDebut)
                .dateFin(dateFin)
                .statut(StatutSeance.PLANIFIEE)
                .statutPresenceEleve(StatutPresence.EN_ATTENTE)
                .contrat(contrat)
                .remarques(demande.getCommentaire())
                .lieuRendezVous(demande.getLieuRendezVous())
                .build();
        seanceRepository.save(seance);
        
        notificationService.notifierEleveDemandeApprouvee(demande.getEleve(), demande.getDateSeanceDemandee());
    }

    // ────────────────────────────────────────────────────────────────────────────
    // MONITEUR: Refuser la demande  →  statut = REFUSEE
    // ────────────────────────────────────────────────────────────────────────────

    @Transactional
    public void refuserDemande(Long demandeId, String raison, Long moniteurId) {
        DemandeSeanceConduite demande = demandeRepository.findById(demandeId)
                .orElseThrow(() -> new ResourceNotFoundException("Demande", "id", demandeId));

        contratRepository.findByEleveId(demande.getEleve().getId()).stream()
                .filter(c -> c.getStatut().isActif() && c.getMoniteur() != null && c.getMoniteur().getId().equals(moniteurId))
                .findFirst()
                .orElseThrow(() -> new BusinessRuleException("Vous n'êtes pas autorisé à refuser cette demande"));

        demande.setStatut(StatutDemandeSeance.REFUSEE);
        demande.setCommentaire((demande.getCommentaire() != null ? demande.getCommentaire() : "") + " [REFUS MONITEUR: " + raison + "]");
        demandeRepository.save(demande);

        notificationService.notifierEleveDemandeRefusee(demande.getEleve(), demande.getDateSeanceDemandee(), raison);
    }

    // ────────────────────────────────────────────────────────────────────────────
    // MONITEUR: Proposer une modification  →  statut = MODIFIEE
    // ────────────────────────────────────────────────────────────────────────────

    @Transactional
    public void modifierDemande(Long demandeId, DemandeSeanceRequest request, Long moniteurId) {
        DemandeSeanceConduite demande = demandeRepository.findById(demandeId)
                .orElseThrow(() -> new ResourceNotFoundException("Demande", "id", demandeId));

        contratRepository.findByEleveId(demande.getEleve().getId()).stream()
                .filter(c -> c.getStatut().isActif() && c.getMoniteur() != null && c.getMoniteur().getId().equals(moniteurId))
                .findFirst()
                .orElseThrow(() -> new BusinessRuleException("Vous n'êtes pas autorisé à modifier cette demande"));

        LocalDateTime nouvelleDate = request.getDateSeanceDemandee();
        int duree = configurationService.getEntity().getDureeSeanceConduite();
        if (nouvelleDate.isBefore(LocalDateTime.now())) {
            throw new BusinessRuleException("La date proposée doit être dans le futur.");
        }
        LocalDateTime dateFin = nouvelleDate.plusMinutes(duree);

        // Check for overlaps for proposed date
        if (!seanceRepository.findOverlappingSessionsForMoniteur(moniteurId, nouvelleDate, dateFin).isEmpty()) {
            throw new BusinessRuleException("Vous avez déjà une séance planifiée sur ce créneau proposé.");
        }
        if (!seanceRepository.findOverlappingSessionsForEleve(demande.getEleve().getId(), nouvelleDate, dateFin).isEmpty()) {
            throw new BusinessRuleException("L'élève a déjà une séance planifiée sur ce créneau proposé.");
        }
        if (!examenRepository.findOverlappingExamsForMoniteur(moniteurId, nouvelleDate.toLocalDate(), nouvelleDate.toLocalTime().minusHours(1), dateFin.toLocalTime()).isEmpty()) {
            throw new BusinessRuleException("Vous avez un examen planifié sur ce créneau proposé.");
        }
        if (!examenRepository.findOverlappingExamsForEleve(demande.getEleve().getId(), nouvelleDate.toLocalDate(), nouvelleDate.toLocalTime().minusHours(1), dateFin.toLocalTime()).isEmpty()) {
            throw new BusinessRuleException("L'élève a un examen planifié sur ce créneau proposé.");
        }

        demande.setDateSeanceDemandee(nouvelleDate);
        demande.setCommentaire(request.getCommentaire());
        demande.setLieuRendezVous(request.getLieuRendezVous());
        demande.setStatut(StatutDemandeSeance.MODIFIEE);
        demandeRepository.save(demande);

        notificationService.notifierEleveDemandeModifiee(demande.getEleve(), nouvelleDate, request.getLieuRendezVous());
    }

    // ────────────────────────────────────────────────────────────────────────────
    // Legacy compatibility: keep validerDemande as alias for approuverDemande
    // ────────────────────────────────────────────────────────────────────────────

    @Transactional
    public void validerDemande(Long demandeId, Long moniteurId) {
        approuverDemande(demandeId, moniteurId);
    }

    // ────────────────────────────────────────────────────────────────────────────
    // DTO Mapping
    // ────────────────────────────────────────────────────────────────────────────

    private DemandeSeanceResponse toResponse(DemandeSeanceConduite d) {
        java.math.BigDecimal solde = java.math.BigDecimal.ZERO;
        if (d.getEleve() != null) {
            // Chercher le contrat actif de l'élève pour le moniteur de la demande (ou le moniteur assigné par défaut)
            var activeContrat = contratRepository.findByEleveId(d.getEleve().getId()).stream()
                    .filter(c -> c.getStatut().isActif())
                    .findFirst();
            
            if (activeContrat.isPresent()) {
                solde = contratService.calculateSolde(activeContrat.get().getId());
            }
        }

        return DemandeSeanceResponse.builder()
                .id(d.getId())
                .dateDemande(d.getDateDemande())
                .dateSeanceDemandee(d.getDateSeanceDemandee())
                .statut(d.getStatut())
                .commentaire(d.getCommentaire())
                .lieuRendezVous(d.getLieuRendezVous())
                .eleveId(d.getEleve() != null ? d.getEleve().getId() : null)
                .eleveNom(d.getEleve() != null ? d.getEleve().getPrenom() + " " + d.getEleve().getNom() : null)
                .solde(solde)
                .build();
    }
}
