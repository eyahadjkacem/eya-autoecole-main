package com.autoecole.service.conduite;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface IPlanningService {
    List<Map<String, Object>> getWeekPlanning(LocalDate weekStart);
    List<Map<String, Object>> getEleveWeekPlanning(Long eleveId, LocalDate weekStart, Long contratId);
    List<Map<String, Object>> getMoniteurWeekPlanning(Long moniteurId, LocalDate weekStart);
    List<Map<String, Object>> getFormateurWeekPlanning(Long formateurId, LocalDate weekStart);
    List<Map<String, Object>> getFormateurWeekPlanningForEleve(Long formateurId, Long eleveId, LocalDate weekStart);
}
