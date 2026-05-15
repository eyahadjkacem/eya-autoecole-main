package com.autoecole.service.utilisateur;

import com.autoecole.dto.response.NotificationResponse;
import com.autoecole.entity.Compte;
import com.autoecole.entity.Eleve;
import com.autoecole.entity.Employe;
import com.autoecole.entity.Moniteur;
import com.autoecole.entity.Notification;
import com.autoecole.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class NotificationService implements INotificationService {

    private final NotificationRepository notificationRepository;
    private final com.autoecole.repository.CompteRepository compteRepository;
    private final com.autoecole.repository.SecretaireRepository secretaireRepository;
    private final org.springframework.context.ApplicationEventPublisher eventPublisher;

    @Transactional
    public void saveAndNotify(Compte compte, String titre, String message) {
        if (compte == null) return;
        Notification notification = Notification.builder()
                .compte(compte)
                .titre(titre)
                .message(message)
                .lu(false)
                .build();
        
        Notification savedNotification = notificationRepository.save(notification);
        log.info("🔔 [NOTIFICATION] À: {} | Titre: {} | Message: {}", compte.getLogin(), titre, message);
        
        // Publier l'événement pour l'envoi d'email asynchrone
        eventPublisher.publishEvent(new com.autoecole.event.NotificationCreatedEvent(this, savedNotification));
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getMyNotifications(Long compteId) {
        return notificationRepository.findByCompteIdOrderByDateCreationDesc(compteId).stream()
                .map(n -> NotificationResponse.builder()
                        .id(n.getId())
                        .titre(n.getTitre())
                        .message(n.getMessage())
                        .lu(n.isLu())
                        .emailEnvoye(n.isEmailEnvoye())
                        .dateCreation(n.getDateCreation())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long compteId) {
        return notificationRepository.countByCompteIdAndLuFalse(compteId);
    }

    @Transactional
    public void markAsRead(Long notificationId) {
        notificationRepository.findById(notificationId).ifPresent(n -> n.setLu(true));
    }

    public void notifierEleveChangementFormateur(Eleve eleve, String ancienFormateur, String nouveauFormateur) {
        String message = String.format("Bonjour %s, votre formateur de code %s a été remplacé par %s. Vos séances seront mises à jour.",
                eleve.getPrenom(), ancienFormateur, nouveauFormateur);
        
        saveAndNotify(eleve.getCompte(), "Changement de formateur", message);
    }

    public void notifierNouveauFormateur(Employe formateur, Eleve eleve) {
        String message = String.format("Bonjour %s, l'élève %s %s a été ajouté à votre liste d'affectation suite à une réaffectation.",
                formateur.getPrenom(), eleve.getPrenom(), eleve.getNom());

        saveAndNotify(formateur.getCompte(), "Nouvel élève affecté", message);
    }

    public void notifierEleveChangementMoniteur(Eleve eleve, String ancienMoniteur, String nouveauMoniteur) {
        String message = String.format("Bonjour %s, votre moniteur %s a été remplacé par %s. Toutes vos séances à venir ont été annulées. Veuillez planifier de nouvelles séances.",
                eleve.getPrenom(), ancienMoniteur, nouveauMoniteur);
        
        saveAndNotify(eleve.getCompte(), "Changement de moniteur", message);
    }

    public void notifierAncienMoniteurReaffectation(Employe moniteur, Eleve eleve) {
        String message = String.format("Bonjour %s, l'élève %s %s ne vous est plus assigné. Les séances planifiées ont été annulées.",
                moniteur.getPrenom(), eleve.getPrenom(), eleve.getNom());

        saveAndNotify(moniteur.getCompte(), "Élève réaffecté", message);
    }

    public void notifierNouveauMoniteurAssignation(Employe moniteur, Eleve eleve) {
        String message = String.format("Bonjour %s, l'élève %s %s vous a été assigné. Veuillez planifier ses séances.",
                moniteur.getPrenom(), eleve.getPrenom(), eleve.getNom());

        saveAndNotify(moniteur.getCompte(), "Nouvel élève assigné", message);
    }

    public void notifierMoniteurDesactivationEleve(Employe moniteur, Eleve eleve) {
        String message = String.format("Bonjour %s, l'élève %s %s a été désactivé. Ses séances à venir ont été annulées.",
                moniteur.getPrenom(), eleve.getPrenom(), eleve.getNom());

        saveAndNotify(moniteur.getCompte(), "Élève désactivé", message);
    }

    public void notifierFormateurCodeDesactivationEleve(Employe formateur, Eleve eleve) {
        String message = String.format("Bonjour %s, l'élève %s %s a été désactivé. Il a été désinscrit de vos séances à venir.",
                formateur.getPrenom(), eleve.getPrenom(), eleve.getNom());

        saveAndNotify(formateur.getCompte(), "Élève désactivé", message);
    }

    public void notifierPermisObtenu(Eleve eleve, String permis) {
        String message = String.format("Félicitations %s ! Votre permis %s a été obtenu avec succès.",
                eleve.getPrenom(), permis);

        saveAndNotify(eleve.getCompte(), "Permis Obtenu !", message);
    }

    public void notifierEleveSeanceAnnulee(Eleve eleve, LocalDateTime date, String raison) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm");
        String message = String.format("Bonjour %s, votre séance de conduite du %s a été annulée. Raison : %s.",
                eleve.getPrenom(), date.format(formatter), raison);

        saveAndNotify(eleve.getCompte(), "Séance Annulée", message);
    }

    public void notifierEleveSeancePlanifiee(Eleve eleve, LocalDateTime date) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm");
        String message = String.format("Bonjour %s, une nouvelle séance de conduite a été planifiée pour le %s.",
                eleve.getPrenom(), date.format(formatter));

        saveAndNotify(eleve.getCompte(), "Nouvelle Séance", message);
    }

    public void notifierEleveSeanceCodeAnnulee(Eleve eleve, LocalDateTime date) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm");
        String message = String.format("Bonjour %s, votre séance de code du %s a été annulée.",
                eleve.getPrenom(), date.format(formatter));

        saveAndNotify(eleve.getCompte(), "Séance Code Annulée", message);
    }

    public void notifierEleveDemandeApprouvee(Eleve eleve, LocalDateTime date) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm");
        String message = String.format("Bonjour %s, votre demande pour le %s a été approuvée.",
                eleve.getPrenom(), date.format(formatter));

        saveAndNotify(eleve.getCompte(), "Demande Approuvée", message);
    }

    public void notifierEleveDemandeRefusee(Eleve eleve, LocalDateTime date, String raison) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm");
        String message = String.format("Bonjour %s, votre demande pour le %s a été refusée. Raison : %s",
                eleve.getPrenom(), date.format(formatter), raison);

        saveAndNotify(eleve.getCompte(), "Demande Refusée", message);
    }

    public void notifierEleveDemandeModifiee(Eleve eleve, LocalDateTime nouvelleDate, String lieuRendezVous) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm");
        String dateStr = nouvelleDate.format(formatter);
        String message;
        
        if (lieuRendezVous != null && !lieuRendezVous.isBlank()) {
            message = String.format("Bonjour %s, votre moniteur a proposé une nouvelle date (%s) et/ou un nouveau lieu (%s) pour votre séance. Merci de valider ou refuser cette proposition.",
                    eleve.getPrenom(), dateStr, lieuRendezVous);
        } else {
            message = String.format("Bonjour %s, votre moniteur a proposé une nouvelle date pour votre séance : le %s. Merci de valider ou refuser cette proposition.",
                    eleve.getPrenom(), dateStr);
        }

        saveAndNotify(eleve.getCompte(), "Nouvelle Proposition", message);
    }

    public void notifierEleveExamenPlanifie(Eleve eleve, String date, String heure, String type) {
        String message = String.format("Bonjour %s, un examen de conduite (%s) a été planifié pour vous le %s à %s.",
                eleve.getPrenom(), type, date, heure);

        saveAndNotify(eleve.getCompte(), "Examen Planifié", message);
    }

    public void notifierEleveExamenModifie(Eleve eleve, String date, String heure) {
        String message = String.format("Bonjour %s, la date de votre examen a été modifiée. Nouveau rendez-vous : le %s à %s.",
                eleve.getPrenom(), date, heure);

        saveAndNotify(eleve.getCompte(), "Examen Modifié", message);
    }

    public void notifierEleveExamenAnnule(Eleve eleve, String date) {
        String message = String.format("Bonjour %s, votre examen prévu le %s a été annulé.",
                eleve.getPrenom(), date);

        saveAndNotify(eleve.getCompte(), "Examen Annulé", message);
    }

    public void notifierEleveExamenResultat(Eleve eleve, String resultat) {
        String status = "REUSSI".equals(resultat) ? "réussi" : "échoué";
        String titre = "REUSSI".equals(resultat) ? "Félicitations !" : "Résultat Examen";
        String message = String.format("Bonjour %s, le résultat de votre examen de conduite est disponible : %s.",
                eleve.getPrenom(), status);

        saveAndNotify(eleve.getCompte(), titre, message);
    }

    public void notifierMoniteurDemandeRecue(Moniteur moniteur, Eleve eleve, LocalDateTime date) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm");
        String message = String.format("Nouvelle demande de séance reçue de %s %s pour le %s.",
                eleve.getPrenom(), eleve.getNom(), date.format(formatter));

        saveAndNotify(moniteur.getCompte(), "Nouvelle Demande", message);
    }

    public void notifierMoniteurPropositionRefusee(Moniteur moniteur, Eleve eleve, LocalDateTime date) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm");
        String message = String.format("L'élève %s %s a refusé votre proposition pour le %s.",
                eleve.getPrenom(), eleve.getNom(), date.format(formatter));

        saveAndNotify(moniteur.getCompte(), "Proposition Refusée", message);
    }

    public void notifierMoniteurPropositionAcceptee(Moniteur moniteur, Eleve eleve, LocalDateTime date) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm");
        String message = String.format("L'élève %s %s a accepté votre proposition pour le %s. La séance est planifiée.",
                eleve.getPrenom(), eleve.getNom(), date.format(formatter));

        saveAndNotify(moniteur.getCompte(), "Proposition Acceptée", message);
    }

    public void notifierAdminVehiculeHorsService(com.autoecole.entity.Vehicule vehicule, Moniteur moniteur, String raison) {
        String message = String.format("ALERTE : Le véhicule %s (%s) assigné au moniteur %s %s est passé HORS SERVICE. Raison : %s",
                vehicule.getMarque(), vehicule.getImmatriculation(), moniteur.getPrenom(), moniteur.getNom(), raison);
        
        compteRepository.findByLogin("admin").ifPresent(adminCompte -> 
            saveAndNotify(adminCompte, "Véhicule Hors Service", message)
        );
    }

    public void notifierSecretariatNouveauDocument(Eleve eleve, com.autoecole.entity.enums.TypeDocument type) {
        String typeLabel = switch (type) {
            case CIN -> "Carte d'identité";
            case PHOTO -> "Photo d'identité";
            case CERTIFICAT_MEDICAL -> "Certificat Médical";
            case PERMIS_B -> "Permis B";
        };

        String titre = "Nouveau document uploadé 📄";
        String message = String.format("L'élève %s %s a téléversé son document : %s. Veuillez le vérifier.",
                eleve.getPrenom(), eleve.getNom(), typeLabel);

        // Notifier toutes les secrétaires
        secretaireRepository.findAll().forEach(sec -> {
            if (sec.getCompte() != null && sec.getCompte().getActif()) {
                saveAndNotify(sec.getCompte(), titre, message);
            }
        });

        // Optionnel: Notifier aussi l'admin
        saveAndNotifyAdmin(titre, message);
    }

    public void saveAndNotifyAdmin(String titre, String message) {
        compteRepository.findByLogin("admin").ifPresent(adminCompte -> 
            saveAndNotify(adminCompte, titre, message)
        );
    }
}
