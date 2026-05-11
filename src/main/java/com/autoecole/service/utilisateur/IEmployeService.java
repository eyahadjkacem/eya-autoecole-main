package com.autoecole.service.utilisateur;

import com.autoecole.dto.request.EmployeRequest;
import com.autoecole.dto.response.EmployeResponse;
import com.autoecole.entity.enums.TypeRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.Map;

public interface IEmployeService {
    Page<EmployeResponse> getAllEmployes(Pageable pageable);
    Page<EmployeResponse> getMoniteurs(Boolean actif, Pageable pageable);
    Page<EmployeResponse> getFormateurs(Boolean actif, Pageable pageable);
    Page<EmployeResponse> getSecretaires(Boolean actif, Pageable pageable);
    EmployeResponse getEmployeById(Long id, TypeRole role);
    EmployeResponse createEmploye(EmployeRequest request);
    EmployeResponse updateEmploye(Long id, EmployeRequest request);
    Map<String, Object> checkDeactivation(Long id, TypeRole role);
    void deactivateEmploye(Long id, TypeRole role, Map<Long, Long> reassignments);
    void reactivateEmploye(Long id, TypeRole role);
}
