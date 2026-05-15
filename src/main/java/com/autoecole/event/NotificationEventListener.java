package com.autoecole.event;

import com.autoecole.entity.Notification;
import com.autoecole.entity.Utilisateur;
import com.autoecole.repository.UtilisateurRepository;
import com.autoecole.service.utilisateur.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@Component
@Slf4j
@RequiredArgsConstructor
public class NotificationEventListener {

    private final EmailService emailService;
    private final UtilisateurRepository utilisateurRepository;
    private final com.autoecole.repository.NotificationRepository notificationRepository;

    @Async
    @org.springframework.transaction.event.TransactionalEventListener(phase = org.springframework.transaction.event.TransactionPhase.AFTER_COMMIT)
    @org.springframework.transaction.annotation.Transactional(propagation = org.springframework.transaction.annotation.Propagation.REQUIRES_NEW)
    public void handleNotificationCreatedEvent(NotificationCreatedEvent event) {
        Notification notification = event.getNotification();
        Long compteId = notification.getCompte().getId();

        log.info("📧 [EVENT] Traitement de la notification {} pour le compte ID {}", notification.getId(), compteId);

        // Récupérer l'utilisateur seulement s'il a un email
        utilisateurRepository.findByCompteIdAndEmailIsNotNull(compteId).ifPresentOrElse(user -> {
            log.info("📧 [EVENT] Utilisateur trouvé: {} | Email: {}", user.getNomComplet(), user.getEmail());
            boolean sent = sendNotificationEmail(user, notification);
            
            notificationRepository.findById(notification.getId()).ifPresent(n -> {
                n.setTentativesEmail(n.getTentativesEmail() + 1);
                n.setDerniereTentativeEmail(java.time.LocalDateTime.now());
                if (sent) {
                    n.setEmailEnvoye(true);
                }
                notificationRepository.save(n);
                log.info("📧 [EVENT] Statut d'envoi mis à jour en base: {}", sent);
            });
        }, () -> log.warn("⚠️ [EVENT] Aucun utilisateur avec email trouvé pour le compte ID {}", compteId));
    }

    private boolean sendNotificationEmail(Utilisateur user, Notification notification) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("nomClient", user.getNomComplet());
        variables.put("titre", notification.getTitre());
        variables.put("message", notification.getMessage());
        variables.put("date", notification.getDateCreation().format(DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm")));
        
        variables.put("appLink", "http://localhost:5173"); 

        return emailService.sendHtmlEmail(
                user.getEmail(),
                "[Auto-École] " + notification.getTitre(),
                "notification-email",
                variables
        );
    }
}
