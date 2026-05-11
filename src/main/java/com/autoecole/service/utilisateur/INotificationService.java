package com.autoecole.service.utilisateur;

import com.autoecole.dto.response.NotificationResponse;
import com.autoecole.entity.Compte;
import com.autoecole.entity.Eleve;
import com.autoecole.entity.Employe;
import com.autoecole.entity.Moniteur;
import com.autoecole.entity.Vehicule;
import com.autoecole.entity.enums.TypeDocument;

import java.time.LocalDateTime;
import java.util.List;

public interface INotificationService {
    void saveAndNotify(Compte compte, String titre, String message);
    List<NotificationResponse> getMyNotifications(Long compteId);
    long getUnreadCount(Long compteId);
    void markAsRead(Long notificationId);
    void notifierEleveChangementFormateur(Eleve eleve, String ancienFormateur, String nouveauFormateur);
    void notifierNouveauFormateur(Employe formateur, Eleve eleve);
    void notifierEleveChangementMoniteur(Eleve eleve, String ancienMoniteur, String nouveauMoniteur);
    void notifierAncienMoniteurReaffectation(Employe moniteur, Eleve eleve);
    void notifierNouveauMoniteurAssignation(Employe moniteur, Eleve eleve);
    void notifierMoniteurDesactivationEleve(Employe moniteur, Eleve eleve);
    void notifierFormateurCodeDesactivationEleve(Employe formateur, Eleve eleve);
    void notifierPermisObtenu(Eleve eleve, String permis);
    void notifierEleveSeanceAnnulee(Eleve eleve, LocalDateTime date, String raison);
    void notifierEleveSeancePlanifiee(Eleve eleve, LocalDateTime date);
    void notifierEleveSeanceCodeAnnulee(Eleve eleve, LocalDateTime date);
    void notifierEleveDemandeApprouvee(Eleve eleve, LocalDateTime date);
    void notifierEleveDemandeRefusee(Eleve eleve, LocalDateTime date, String raison);
    void notifierEleveDemandeModifiee(Eleve eleve, LocalDateTime nouvelleDate, String lieuRendezVous);
    void notifierEleveExamenPlanifie(Eleve eleve, String date, String heure, String type);
    void notifierEleveExamenModifie(Eleve eleve, String date, String heure);
    void notifierEleveExamenAnnule(Eleve eleve, String date);
    void notifierEleveExamenResultat(Eleve eleve, String resultat);
    void notifierMoniteurDemandeRecue(Moniteur moniteur, Eleve eleve, LocalDateTime date);
    void notifierMoniteurPropositionRefusee(Moniteur moniteur, Eleve eleve, LocalDateTime date);
    void notifierMoniteurPropositionAcceptee(Moniteur moniteur, Eleve eleve, LocalDateTime date);
    void notifierAdminVehiculeHorsService(Vehicule vehicule, Moniteur moniteur, String raison);
    void notifierSecretariatNouveauDocument(Eleve eleve, TypeDocument type);
    void saveAndNotifyAdmin(String titre, String message);
}
