package com.autoecole.service.statistique;

import com.autoecole.entity.enums.StatutContrat;
import com.autoecole.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class StatistiquesService implements IStatistiquesService {

    private final EleveRepository eleveRepository;
    private final ContratRepository contratRepository;
    private final PaiementRepository paiementRepository;
    private final SeanceConduiteRepository seanceConduiteRepository;
    private final VehiculeRepository vehiculeRepository;
    private final MoniteurRepository moniteurRepository;
    private final FormateurCodeRepository formateurCodeRepository;

    @Transactional(readOnly = true)
    public Map<String, Object> getDashboardStats() {
        long totalEleves = eleveRepository.count();

        // Élèves actifs = ceux qui ont au moins un contrat actif
        long elevesActifs = contratRepository.findAll().stream()
                .filter(c -> c.getStatut() != null && c.getStatut().isActif())
                .map(c -> c.getEleve().getId())
                .distinct()
                .count();

        // Élèves ayant obtenu leur permis = au moins un contrat PERMIS_OBTENU
        long elevesReussis = contratRepository.findAll().stream()
                .filter(c -> c.getStatut() == StatutContrat.PERMIS_OBTENU)
                .map(c -> c.getEleve().getId())
                .distinct()
                .count();

        BigDecimal totalRevenu = paiementRepository.findAll().stream()
                .map(p -> p.getMontant())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long totalSeancesConduite = seanceConduiteRepository.count();
        long totalVehicules = vehiculeRepository.count();
        long totalMoniteurs = moniteurRepository.count();
        long totalFormateurs = formateurCodeRepository.count();

        int tauxReussite = totalEleves > 0
                ? (int) Math.round((double) elevesReussis / totalEleves * 100)
                : 0;

        return Map.of(
                "elevesActifs", elevesActifs,
                "totalEleves", totalEleves,
                "elevesReussis", elevesReussis,
                "totalRevenu", totalRevenu,
                "totalSeancesConduite", totalSeancesConduite,
                "totalVehicules", totalVehicules,
                "totalMoniteurs", totalMoniteurs,
                "totalFormateurs", totalFormateurs,
                "tauxReussite", tauxReussite
        );
    }
}
