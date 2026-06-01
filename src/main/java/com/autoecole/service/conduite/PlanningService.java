package com.autoecole.service.conduite;

import com.autoecole.entity.*;
import com.autoecole.entity.enums.StatutSeance;
import com.autoecole.repository.ExamenCodeRepository;
import com.autoecole.repository.ExamenConduiteRepository;
import com.autoecole.repository.ContratRepository;
import com.autoecole.repository.SeanceCodeRepository;
import com.autoecole.repository.SeanceConduiteRepository;
import com.autoecole.service.statistique.IConfigurationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class PlanningService implements IPlanningService {

    private final SeanceConduiteRepository seanceConduiteRepo;
    private final SeanceCodeRepository seanceCodeRepo;
    private final ExamenCodeRepository examenCodeRepo;
    private final ExamenConduiteRepository examenConduiteRepo;
    private final ContratRepository contratRepository;
    private final IConfigurationService configurationService;

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getWeekPlanning(LocalDate weekStart) {
        LocalDateTime start = weekStart.atStartOfDay();
        LocalDateTime end = weekStart.plusDays(7).atStartOfDay();

        List<Map<String, Object>> events = new ArrayList<>();

        // Séances conduite
        seanceConduiteRepo.findAll().stream()
                .filter(s -> s.getDateDebut() != null
                        && !s.getDateDebut().isBefore(start)
                        && s.getDateDebut().isBefore(end)
                        && s.getStatut() != StatutSeance.ANNULEE)
                .forEach(sc -> events.add(mapConduiteEvent(sc, true)));

        // Séances code
        seanceCodeRepo.findAll().stream()
                .filter(s -> s.getDateDebut() != null
                        && !s.getDateDebut().isBefore(start)
                        && s.getDateDebut().isBefore(end)
                        && s.getStatut() != StatutSeance.ANNULEE)
                .forEach(sc -> events.add(mapCodeEvent(sc, true, null)));

        // Examens Code
        examenCodeRepo.findByDateDebutBetween(start, end).stream()
                .forEach(e -> events.add(mapExamenCodeEvent(e)));

        // Examens Conduite
        examenConduiteRepo.findByDateExamenBetween(start.toLocalDate(), end.toLocalDate()).stream()
                .forEach(e -> events.add(mapExamenConduiteEvent(e)));

        events.sort(Comparator.comparing((Map<String, Object> e) -> (String) e.get("date"))
                .thenComparing(e -> (String) e.get("startTime")));

        return events;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getEleveWeekPlanning(Long eleveId, LocalDate weekStart, Long contratId) {
        LocalDateTime start = weekStart.atStartOfDay();
        LocalDateTime end = weekStart.plusDays(7).atStartOfDay();

        List<Map<String, Object>> events = new ArrayList<>();

        seanceConduiteRepo.findAll().stream()
                .filter(s -> s.getDateDebut() != null
                        && !s.getDateDebut().isBefore(start)
                        && s.getDateDebut().isBefore(end)
                        && s.getStatut() != StatutSeance.ANNULEE
                        && s.getContrat() != null
                        && (contratId != null ? s.getContrat().getId().equals(contratId) : (s.getContrat().getEleve() != null && s.getContrat().getEleve().getId().equals(eleveId))))
                .forEach(sc -> events.add(mapConduiteEvent(sc, false)));

        Contrat contrat = contratId != null ? contratRepository.findById(contratId).orElse(null) : contratRepository.findByEleveId(eleveId).stream()
                .filter(c -> c.getStatut() != null && c.getStatut().isActif())
                .findFirst()
                .orElse(null);

        if (contrat != null && contrat.getFormateurCode() != null) {
            Long formateurId = contrat.getFormateurCode().getId();
            seanceCodeRepo.findAll().stream()
                    .filter(s -> s.getDateDebut() != null
                            && !s.getDateDebut().isBefore(start)
                            && s.getDateDebut().isBefore(end)
                            && s.getStatut() != StatutSeance.ANNULEE
                            && s.getFormateur() != null
                            && s.getFormateur().getId().equals(formateurId)
                            && s.getInscriptions().stream().anyMatch(i -> i.getContrat().getEleve().getId().equals(eleveId)))
                    .forEach(sc -> events.add(mapCodeEvent(sc, false, eleveId)));
        }

        events.sort(Comparator.comparing((Map<String, Object> e) -> (String) e.get("date"))
                .thenComparing(e -> (String) e.get("startTime")));

        return events;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getMoniteurWeekPlanning(Long moniteurId, LocalDate weekStart) {
        LocalDateTime start = weekStart.atStartOfDay();
        LocalDateTime end = weekStart.plusDays(7).atStartOfDay();

        List<Map<String, Object>> events = new ArrayList<>();

        // Only driving sessions for this moniteur
        seanceConduiteRepo.findAll().stream()
                .filter(s -> s.getDateDebut() != null
                        && !s.getDateDebut().isBefore(start)
                        && s.getDateDebut().isBefore(end)
                        && s.getStatut() != StatutSeance.ANNULEE
                        && s.getContrat() != null
                        && s.getContrat().getMoniteur() != null
                        && s.getContrat().getMoniteur().getId().equals(moniteurId))
                .forEach(sc -> events.add(mapConduiteEvent(sc, false)));

        // Examens Conduite pour ce moniteur
        examenConduiteRepo.findByDateExamenBetween(start.toLocalDate(), end.toLocalDate()).stream()
                .filter(e -> e.getContrat() != null
                        && e.getContrat().getMoniteur() != null
                        && e.getContrat().getMoniteur().getId().equals(moniteurId)
                        && e.getStatut() != com.autoecole.entity.enums.StatutExamenConduite.ANNULE)
                .forEach(e -> events.add(mapExamenConduiteEvent(e)));

        events.sort(Comparator.comparing((Map<String, Object> e) -> (String) e.get("date"))
                .thenComparing(e -> (String) e.get("startTime")));

        return events;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getFormateurWeekPlanning(Long formateurId, LocalDate weekStart) {
        LocalDateTime start = weekStart.atStartOfDay();
        LocalDateTime end = weekStart.plusDays(7).atStartOfDay();

        List<Map<String, Object>> events = new ArrayList<>();

        // Only code sessions for this formateur
        seanceCodeRepo.findByFormateurIdAndDateDebutBetween(formateurId, start, end).stream()
                .filter(s -> s.getStatut() != StatutSeance.ANNULEE)
                .forEach(sc -> events.add(mapCodeEvent(sc, false, null)));

        events.sort(Comparator.comparing((Map<String, Object> e) -> (String) e.get("date"))
                .thenComparing(e -> (String) e.get("startTime")));

        return events;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getFormateurWeekPlanningForEleve(Long formateurId, Long eleveId, LocalDate weekStart) {
        LocalDateTime start = weekStart.atStartOfDay();
        LocalDateTime end = weekStart.plusDays(7).atStartOfDay();

        List<Map<String, Object>> events = new ArrayList<>();

        seanceCodeRepo.findByFormateurIdAndDateDebutBetween(formateurId, start, end).stream()
                .filter(s -> s.getStatut() != StatutSeance.ANNULEE)
                .forEach(sc -> events.add(mapCodeEvent(sc, false, eleveId)));

        events.sort(Comparator.comparing((Map<String, Object> e) -> (String) e.get("date"))
                .thenComparing(e -> (String) e.get("startTime")));

        return events;
    }

    private Map<String, Object> mapConduiteEvent(SeanceConduite sc, boolean isAdminView) {
        Contrat contrat = sc.getContrat();
        String eleveName = "";
        String moniteurName = "";
        if (contrat != null) {
            if (contrat.getEleve() != null) eleveName = contrat.getEleve().getPrenom() + " " + contrat.getEleve().getNom();
            if (contrat.getMoniteur() != null) moniteurName = contrat.getMoniteur().getPrenom() + " " + contrat.getMoniteur().getNom();
        }
        String vehicleInfo = "";
        LocalDateTime endTime = sc.getDateFin() != null ? sc.getDateFin() : sc.getDateDebut().plusMinutes(configurationService.getEntity().getDureeSeanceConduite());

        Map<String, Object> event = new LinkedHashMap<>();
        event.put("id", "conduite-" + sc.getId());
        event.put("type", "cours_conduite");
        event.put("title", isAdminView ? "Conduite" : eleveName);
        if (isAdminView && !eleveName.isEmpty()) {
            event.put("subtitle", eleveName);
        }
        event.put("instructor", isAdminView ? "👨‍🏫 " + moniteurName : moniteurName);
        event.put("date", sc.getDateDebut().toLocalDate().toString());
        event.put("day", frenchDayName(sc.getDateDebut().toLocalDate()));
        event.put("startTime", sc.getDateDebut().toLocalTime().format(DateTimeFormatter.ofPattern("HH:mm")));
        event.put("endTime", endTime.toLocalTime().format(DateTimeFormatter.ofPattern("HH:mm")));
        event.put("location", sc.getLieuRendezVous() != null ? sc.getLieuRendezVous() : "");
        event.put("vehicle", vehicleInfo);
        event.put("remarques", sc.getRemarques() != null ? sc.getRemarques() : "");
        return event;
    }

    private Map<String, Object> mapCodeEvent(SeanceCode sc, boolean isAdminView, Long eleveId) {
        String formateurName = sc.getFormateur() != null ? sc.getFormateur().getPrenom() + " " + sc.getFormateur().getNom() : "";
        int duree = configurationService.getEntity().getDureeSeanceCode();
        LocalDateTime endTime = sc.getDateDebut().plusMinutes(duree);

        Map<String, Object> event = new LinkedHashMap<>();
        event.put("id", "code-" + sc.getId());
        event.put("type", "cours_code");
        event.put("title", "Séance Code");
        
        // Pour les séances de code, on pourrait lister les élèves inscrits. 
        // Comme ils ne sont pas chargés ici directement, on peut au moins afficher un indicateur ou rien si on n'a pas la liste facile.
        // Si besoin, on pourrait faire: sc.getInscriptions().stream().map(...).collect(...)
        if (isAdminView && sc.getInscriptions() != null && !sc.getInscriptions().isEmpty()) {
            String elevesNames = sc.getInscriptions().stream()
                    .map(i -> i.getContrat().getEleve().getPrenom())
                    .reduce((a, b) -> a + ", " + b).orElse("");
            event.put("subtitle", elevesNames);
        }

        event.put("instructor", isAdminView ? "👨‍🏫 " + formateurName : formateurName);
        event.put("date", sc.getDateDebut().toLocalDate().toString());
        event.put("day", frenchDayName(sc.getDateDebut().toLocalDate()));
        event.put("startTime", sc.getDateDebut().toLocalTime().format(DateTimeFormatter.ofPattern("HH:mm")));
        event.put("endTime", endTime.toLocalTime().format(DateTimeFormatter.ofPattern("HH:mm")));
        event.put("location", "");
        event.put("remarques", "");
        event.put("nbInscrits", sc.getNombreInscrits());
        event.put("capaciteMax", sc.getCapaciteMax() != null ? sc.getCapaciteMax() : 10);
        
        boolean estInscrit = false;
        if (eleveId != null && sc.getInscriptions() != null) {
            estInscrit = sc.getInscriptions().stream()
                    .anyMatch(i -> i.getContrat().getEleve().getId().equals(eleveId));
        }
        event.put("estInscrit", estInscrit);
        event.put("statut", sc.getStatut() != null ? sc.getStatut().name() : "");
        
        return event;
    }

    private Map<String, Object> mapExamenCodeEvent(ExamenCode e) {
        LocalDateTime dateDebut = e.getDateDebut() != null ? e.getDateDebut() : LocalDateTime.now();
        // Pour les examens, on peut utiliser une durée fixe (ex: 3h) ou configurer plus tard
        LocalDateTime dateFin = dateDebut.plusHours(3);

        Map<String, Object> event = new LinkedHashMap<>();
        event.put("id", "exam-code-" + e.getId());
        event.put("type", "exam_code");
        event.put("title", "EXAMEN CODE");
        
        if (e.getInscriptions() != null && !e.getInscriptions().isEmpty()) {
            String elevesNames = e.getInscriptions().stream()
                    .map(i -> i.getContrat().getEleve().getPrenom())
                    .reduce((a, b) -> a + ", " + b).orElse("");
            event.put("subtitle", elevesNames);
        }

        event.put("instructor", "👨‍💼 Surveillant Admin");
        event.put("date", dateDebut.toLocalDate().toString());
        event.put("day", frenchDayName(dateDebut.toLocalDate()));
        event.put("startTime", dateDebut.toLocalTime().format(DateTimeFormatter.ofPattern("HH:mm")));
        event.put("endTime", dateFin.toLocalTime().format(DateTimeFormatter.ofPattern("HH:mm")));
        event.put("location", e.getCentreExamen() != null ? e.getCentreExamen() : "");
        event.put("remarques", e.getCommentaires() != null ? e.getCommentaires() : "");
        return event;
    }

    private Map<String, Object> mapExamenConduiteEvent(ExamenConduite e) {
        LocalDate date = e.getDateExamen();
        java.time.LocalTime time = e.getHeureExamen();
        // Pour les examens, on utilise 2h de durée
        java.time.LocalTime endTime = time.plusHours(2);
        
        String moniteurName = "";
        String eleveName = "";
        if (e.getContrat() != null) {
            if (e.getContrat().getMoniteur() != null) moniteurName = e.getContrat().getMoniteur().getPrenom() + " " + e.getContrat().getMoniteur().getNom();
            if (e.getContrat().getEleve() != null) eleveName = e.getContrat().getEleve().getPrenom() + " " + e.getContrat().getEleve().getNom();
        }

        Map<String, Object> event = new LinkedHashMap<>();
        event.put("id", "exam-cond-" + e.getId());
        event.put("type", "exam_conduite");
        event.put("title", "EXAMEN CONDUITE");
        if (!eleveName.isEmpty()) {
            event.put("subtitle", eleveName);
        }
        event.put("instructor", "👨‍🏫 " + moniteurName);
        event.put("date", date.toString());
        event.put("day", frenchDayName(date));
        event.put("startTime", time.format(DateTimeFormatter.ofPattern("HH:mm")));
        event.put("endTime", endTime.format(DateTimeFormatter.ofPattern("HH:mm")));
        event.put("location", e.getCentreExamen() != null ? e.getCentreExamen() : "");
        event.put("remarques", e.getCommentaires() != null ? e.getCommentaires() : "");
        return event;
    }

    private String frenchDayName(LocalDate date) {
        return switch (date.getDayOfWeek()) {
            case SUNDAY -> "Dimanche";
            case MONDAY -> "Lundi";
            case TUESDAY -> "Mardi";
            case WEDNESDAY -> "Mercredi";
            case THURSDAY -> "Jeudi";
            case FRIDAY -> "Vendredi";
            case SATURDAY -> "Samedi";
        };
    }
}
