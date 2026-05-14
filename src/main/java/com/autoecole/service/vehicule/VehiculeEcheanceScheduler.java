package com.autoecole.service.vehicule;

import com.autoecole.entity.Vehicule;
import com.autoecole.repository.VehiculeRepository;
import com.autoecole.service.utilisateur.INotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
@Slf4j
@RequiredArgsConstructor
public class VehiculeEcheanceScheduler {

    private final VehiculeRepository vehiculeRepository;
    private final INotificationService notificationService;

    /**
     * Exécute une vérification quotidienne des échéances (Vignette et Visite Technique)
     * à 08:00 du matin.
     */
    @Scheduled(cron = "0 0 8 * * *")
    public void verifierEcheancesVehicules() {
        log.info("⏰ [SCHEDULER] Vérification des échéances des véhicules...");
        List<Vehicule> vehicules = vehiculeRepository.findAll();
        LocalDate today = LocalDate.now();

        for (Vehicule v : vehicules) {
            checkEcheance(v, v.getProchaineVignette(), "Vignette", today);
            checkEcheance(v, v.getProchaineVisite(), "Visite Technique", today);
        }
    }

    private void checkEcheance(Vehicule v, LocalDate dateEcheance, String type, LocalDate today) {
        if (dateEcheance == null) return;

        if (dateEcheance.isEqual(today.plusDays(7))) {
            notifier(v, type, 7);
        } else if (dateEcheance.isEqual(today.plusDays(1))) {
            notifier(v, type, 1);
        } else if (dateEcheance.isEqual(today)) {
            notifier(v, type, 0);
        }
    }

    private void notifier(Vehicule v, String type, int joursRestants) {
        String titre = "⚠️ Échéance " + type;
        String message;
        
        if (joursRestants == 0) {
            message = String.format("URGENT : L'échéance de la %s pour le véhicule %s (%s) est AUJOURD'HUI !",
                    type.toLowerCase(), v.getMarque(), v.getImmatriculation());
        } else {
            message = String.format("Alerte : L'échéance de la %s pour le véhicule %s (%s) est dans %d jour(s) (le %s).",
                    type.toLowerCase(), v.getMarque(), v.getImmatriculation(), joursRestants, v.getProchaineVignette());
        }

        log.info("🔔 Notification Admin pour {}: {}", v.getImmatriculation(), message);
        
        // On utilise la méthode de NotificationService pour notifier l'admin
        // Note: NotificationService a déjà une méthode pour l'admin
        notificationService.saveAndNotifyAdmin(titre, message);
    }
}
