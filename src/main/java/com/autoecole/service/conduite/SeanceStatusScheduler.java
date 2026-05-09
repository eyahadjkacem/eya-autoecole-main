package com.autoecole.service.conduite;

import com.autoecole.entity.SeanceCode;
import com.autoecole.entity.SeanceConduite;
import com.autoecole.entity.enums.StatutSeance;
import com.autoecole.repository.SeanceCodeRepository;
import com.autoecole.repository.SeanceConduiteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SeanceStatusScheduler {

    private final SeanceConduiteRepository seanceConduiteRepository;
    private final SeanceCodeRepository seanceCodeRepository;

    /**
     * Chaque minute, on vérifie les séances planifiées dont l'heure de fin est passée.
     * On les marque automatiquement comme TERMINEE.
     */
    @Scheduled(fixedRate = 60000) // 60000 ms = 1 minute
    @Transactional
    public void autoTerminateSessions() {
        LocalDateTime now = LocalDateTime.now();

        // 1. Séances de conduite
        List<SeanceConduite> expiredConduite = seanceConduiteRepository.findByStatutAndDateFinBefore(StatutSeance.PLANIFIEE, now);

        if (!expiredConduite.isEmpty()) {
            log.info("Auto-terminaison de {} séances de conduite", expiredConduite.size());
            expiredConduite.forEach(s -> s.setStatut(StatutSeance.TERMINEE));
            seanceConduiteRepository.saveAll(expiredConduite);
        }

        // 2. Séances de code
        List<SeanceCode> expiredCode = seanceCodeRepository.findByStatutAndDateFinBefore(StatutSeance.PLANIFIEE, now);

        if (!expiredCode.isEmpty()) {
            log.info("Auto-terminaison de {} séances de code", expiredCode.size());
            expiredCode.forEach(s -> s.setStatut(StatutSeance.TERMINEE));
            seanceCodeRepository.saveAll(expiredCode);
        }
    }
}
