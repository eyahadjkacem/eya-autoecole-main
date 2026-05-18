package com.autoecole.service.utilisateur;

import com.autoecole.dto.request.EmployeRequest;
import com.autoecole.dto.response.EmployeResponse;
import com.autoecole.entity.*;
import com.autoecole.entity.enums.StatutSeance;
import com.autoecole.entity.enums.TypeRole;
import com.autoecole.exception.BusinessRuleException;
import com.autoecole.exception.ResourceNotFoundException;
import com.autoecole.mapper.EmployeMapper;
import com.autoecole.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class EmployeService implements IEmployeService {

    private final MoniteurRepository moniteurRepository;
    private final FormateurCodeRepository formateurCodeRepository;
    private final SecretaireRepository secretaireRepository;
    private final PermisRepository permisRepository;
    private final CompteRepository compteRepository;
    private final ContratRepository contratRepository;
    private final SeanceConduiteRepository seanceConduiteRepository;
    private final SeanceCodeRepository seanceCodeRepository;
    private final VehiculeRepository vehiculeRepository;
    private final AffectationVehiculeRepository affectationVehiculeRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;
    private final INotificationService notificationService;

    @Transactional(readOnly = true)
    public Page<EmployeResponse> getAllEmployes(Pageable pageable) {
        return moniteurRepository.findAll(pageable).map(EmployeMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<EmployeResponse> getMoniteurs(Boolean actif, Pageable pageable) {
        boolean filterActif = (actif == null) || actif;
        return moniteurRepository.findByCompteActif(filterActif, pageable).map(EmployeMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<EmployeResponse> getFormateurs(Boolean actif, Pageable pageable) {
        boolean filterActif = (actif == null) || actif;
        return formateurCodeRepository.findByCompteActif(filterActif, pageable).map(EmployeMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<EmployeResponse> getSecretaires(Boolean actif, Pageable pageable) {
        boolean filterActif = (actif == null) || actif;
        return secretaireRepository.findByCompteActif(filterActif, pageable).map(EmployeMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public EmployeResponse getEmployeById(Long id, TypeRole role) {
        Employe employe = findEmployeByIdAndRole(id, role);
        return EmployeMapper.toResponse(employe);
    }

    @Transactional
    public EmployeResponse createEmploye(EmployeRequest request) {
        if (compteRepository.existsByLogin(request.getLogin())) {
            throw new BusinessRuleException("Un compte avec ce login existe déjà");
        }
        if (utilisateurRepository.existsByCin(request.getCin())) {
            throw new BusinessRuleException("Un utilisateur avec ce CIN existe déjà");
        }
        if (request.getEmail() != null && !request.getEmail().isBlank() && utilisateurRepository.existsByEmail(request.getEmail())) {
            throw new BusinessRuleException("Cet email est déjà utilisé par un autre utilisateur");
        }

        Compte compte = Compte.builder()
                .login(request.getLogin())
                .motDePasse(passwordEncoder.encode(request.getMotDePasse()))
                .actif(true)
                .tentativesEchouees(0)
                .build();

        Employe employe;
        switch (request.getRole()) {
            case MONITEUR -> {
                Moniteur moniteur = new Moniteur();
                if (request.getSpecialitePermisIds() != null) {
                    moniteur.setSpecialites(permisRepository.findAllById(request.getSpecialitePermisIds()));
                }
                if (request.getVehiculeId() != null) {
                    assignVehiculeToMoniteur(moniteur, request.getVehiculeId());
                }
                employe = moniteur;
            }
            case FORMATEUR_CODE -> {
                FormateurCode formateur = new FormateurCode();
                employe = formateur;
            }
            case SECRETAIRE -> {
                employe = new Secretaire();
            }
            default -> throw new BusinessRuleException("Rôle employé invalide: " + request.getRole());
        }

        employe.setCin(request.getCin());
        employe.setNom(request.getNom());
        employe.setPrenom(request.getPrenom());
        employe.setEmail(request.getEmail());
        employe.setTelephone(request.getTelephone());
        employe.setDateNaissance(request.getDateNaissance());
        employe.setAdresse(request.getAdresse());
        employe.setDateEmbauche(request.getDateEmbauche());
        employe.setCompte(compte);

        Employe saved = saveEmploye(employe, request.getRole());

        // Envoyer la notification de bienvenue avec les identifiants
        String message = String.format(
            "Bienvenue %s %s ! Votre compte %s a été créé avec succès.\n\n" +
            "Voici vos identifiants pour accéder à votre espace :\n" +
            "Login : %s\n" +
            "Mot de passe : %s\n\n" +
            "Vous pouvez vous connecter à l'adresse : http://localhost:5173",
            saved.getPrenom(), saved.getNom(), request.getRole().name(), request.getLogin(), request.getMotDePasse()
        );
        notificationService.saveAndNotify(compte, "Activation de votre compte 🔑", message);

        return EmployeMapper.toResponse(saved);
    }

    @Transactional
    public EmployeResponse updateEmploye(Long id, EmployeRequest request) {
        Employe employe = findEmployeByIdAndRole(id, request.getRole());

        employe.setCin(request.getCin());
        employe.setNom(request.getNom());
        employe.setPrenom(request.getPrenom());
        employe.setEmail(request.getEmail());
        employe.setTelephone(request.getTelephone());
        employe.setDateNaissance(request.getDateNaissance());
        employe.setAdresse(request.getAdresse());
        employe.setDateEmbauche(request.getDateEmbauche());

        if (employe.getCompte() != null) {
            if (request.getLogin() != null && !request.getLogin().equals("unchanged") && !employe.getCompte().getLogin().equals(request.getLogin())) {
                if (compteRepository.existsByLogin(request.getLogin())) {
                    throw new BusinessRuleException("Ce login est déjà utilisé par un autre compte");
                }
                employe.getCompte().setLogin(request.getLogin());
            }
            if (request.getMotDePasse() != null && !request.getMotDePasse().equals("unchanged") && !request.getMotDePasse().isBlank()) {
                employe.getCompte().setMotDePasse(passwordEncoder.encode(request.getMotDePasse()));
            }
        }

        if (employe instanceof Moniteur moniteur) {
            if (request.getSpecialitePermisIds() != null) {
                moniteur.setSpecialites(permisRepository.findAllById(request.getSpecialitePermisIds()));
            }
            if (request.getVehiculeId() != null) {
                assignVehiculeToMoniteur(moniteur, request.getVehiculeId());
            }
        } else if (employe instanceof FormateurCode) {
            // No specific fields to update for FormateurCode currently
        }

        Employe saved = saveEmploye(employe, request.getRole());
        return EmployeMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> checkDeactivation(Long id, TypeRole role) {
        Employe employe = findEmployeByIdAndRole(id, role);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", id);
        result.put("role", role);
        result.put("nom", employe.getPrenom() + " " + employe.getNom());

        boolean needsReplacement = false;
        // For moniteur: group by contract (each contract = 1 student = 1 replacement choice)
        // For formateur: group by session
        List<Map<String, Object>> assignmentItems = new ArrayList<>();

        if (role == TypeRole.MONITEUR) {
            List<Contrat> activeContrats = contratRepository.findByMoniteurId(id).stream()
                    .filter(c -> c.getStatut() != null && c.getStatut().isActif()).toList();
            if (!activeContrats.isEmpty()) {
                needsReplacement = true;
                for (Contrat c : activeContrats) {
                    // Count future sessions for this contract
                    long futureSessions = seanceConduiteRepository.findAll().stream()
                            .filter(s -> s.getContrat().getId().equals(c.getId())
                                    && s.getDateDebut().isAfter(LocalDateTime.now())
                                    && s.getStatut() == StatutSeance.PLANIFIEE)
                            .count();

                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("contratId", c.getId());
                    item.put("numeroContrat", c.getNumeroContrat());
                    item.put("eleveNom", c.getEleve().getPrenom() + " " + c.getEleve().getNom());
                    item.put("eleveCin", c.getEleve().getCin());
                    item.put("permis", c.getPermis().getLibelle());
                    item.put("futureSeances", futureSessions);
                    assignmentItems.add(item);
                }
            }
        } else if (role == TypeRole.FORMATEUR_CODE) {
            List<Contrat> activeContrats = contratRepository.findAll().stream()
                    .filter(c -> c.getFormateurCode() != null && c.getFormateurCode().getId().equals(id))
                    .filter(c -> c.getStatut() != null && c.getStatut().isActif())
                    .toList();

            if (!activeContrats.isEmpty()) {
                needsReplacement = true;
                for (Contrat c : activeContrats) {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("contratId", c.getId());
                    item.put("numeroContrat", c.getNumeroContrat());
                    item.put("eleveNom", c.getEleve().getPrenom() + " " + c.getEleve().getNom());
                    item.put("eleveCin", c.getEleve().getCin());
                    item.put("permis", c.getPermis().getLibelle());
                    item.put("futureSeances", 0); // Not directly applicable or can be computed if needed
                    assignmentItems.add(item);
                }
            }
        }

        result.put("needsReplacement", needsReplacement);
        result.put("assignmentItems", assignmentItems);

        // Possible replacements
        List<Map<String, Object>> replacements = new ArrayList<>();
        if (needsReplacement) {
            if (role == TypeRole.MONITEUR) {
                moniteurRepository.findAll().stream()
                        .filter(m -> !m.getId().equals(id) && m.getCompte().getActif())
                        .forEach(m -> replacements.add(Map.of("id", m.getId(), "nom", m.getPrenom() + " " + m.getNom())));
            } else if (role == TypeRole.FORMATEUR_CODE) {
                formateurCodeRepository.findAll().stream()
                        .filter(f -> !f.getId().equals(id) && f.getCompte().getActif())
                        .forEach(f -> replacements.add(Map.of("id", f.getId(), "nom", f.getPrenom() + " " + f.getNom())));
            }
        }
        result.put("replacements", replacements);

        return result;
    }

    @Transactional
    public void deactivateEmploye(Long id, TypeRole role, Map<Long, Long> reassignments) {
        Employe employe = findEmployeByIdAndRole(id, role);

        if (reassignments != null && !reassignments.isEmpty()) {
            if (role == TypeRole.MONITEUR) {
                // reassignments: contratId -> replacementMoniteurId
                for (Map.Entry<Long, Long> entry : reassignments.entrySet()) {
                    Long contratId = entry.getKey();
                    Long replacementMoniteurId = entry.getValue();
                    Moniteur replacement = moniteurRepository.findById(replacementMoniteurId)
                            .orElseThrow(() -> new ResourceNotFoundException("Moniteur remplaçant", "id", replacementMoniteurId));
                    Contrat contrat = contratRepository.findById(contratId)
                            .orElseThrow(() -> new ResourceNotFoundException("Contrat", "id", contratId));
                    contrat.setMoniteur(replacement);
                    contratRepository.save(contrat);
                }
            } else if (role == TypeRole.FORMATEUR_CODE) {
                // reassignments: contratId -> replacementFormateurId
                for (Map.Entry<Long, Long> entry : reassignments.entrySet()) {
                    Long contratId = entry.getKey();
                    Long replacementFormateurId = entry.getValue();
                    FormateurCode replacement = formateurCodeRepository.findById(replacementFormateurId)
                            .orElseThrow(() -> new ResourceNotFoundException("Formateur remplaçant", "id", replacementFormateurId));
                    Contrat contrat = contratRepository.findById(contratId)
                            .orElseThrow(() -> new ResourceNotFoundException("Contrat", "id", contratId));
                    contrat.setFormateurCode(replacement);
                    contratRepository.save(contrat);

                    // Notifications
                    notificationService.notifierEleveChangementFormateur(
                            contrat.getEleve(),
                            employe.getPrenom() + " " + employe.getNom(),
                            replacement.getPrenom() + " " + replacement.getNom()
                    );
                    notificationService.notifierNouveauFormateur(replacement, contrat.getEleve());
                }
            }
        }

        if (role == TypeRole.MONITEUR) {
            // Règle métier: Désactivation moniteur
            List<Contrat> activeContrats = contratRepository.findByMoniteurId(id).stream()
                    .filter(c -> c.getStatut() != null && c.getStatut().isActif()).toList();

            for (Contrat c : activeContrats) {
                // 1. Annuler les séances futures
                List<SeanceConduite> futureSessions = seanceConduiteRepository.findByContratId(c.getId()).stream()
                        .filter(s -> s.getDateDebut().isAfter(LocalDateTime.now()) 
                                && s.getStatut() == StatutSeance.PLANIFIEE)
                        .toList();
                
                for (SeanceConduite s : futureSessions) {
                    s.setStatut(StatutSeance.ANNULEE);
                    seanceConduiteRepository.save(s);
                }

                // 2. Notifications
                notificationService.notifierMoniteurDesactivationEleve(employe, c.getEleve());
                // Note: The UI handles manual reassignment, so we only notify the student here
                // if they are not already reassigned in this same call.
                // However, the rule says "Notifier l'élève".
            }
        } else if (role == TypeRole.FORMATEUR_CODE) {
            // Annuler toutes les séances à venir
            List<SeanceCode> futureSessions = seanceCodeRepository.findByFormateurId(id).stream()
                    .filter(s -> s.getDateDebut().isAfter(LocalDateTime.now())
                            && s.getStatut() == StatutSeance.PLANIFIEE)
                    .toList();
            for (SeanceCode s : futureSessions) {
                s.setStatut(StatutSeance.ANNULEE);
                seanceCodeRepository.save(s);
            }
        }

        employe.getCompte().setActif(false);
        saveEmploye(employe, role);
    }

    @Transactional
    public void reactivateEmploye(Long id, TypeRole role) {
        Employe employe = findEmployeByIdAndRole(id, role);
        employe.getCompte().setActif(true);
        saveEmploye(employe, role);
    }

    private void assignVehiculeToMoniteur(Moniteur moniteur, Long vehiculeId) {
        // Find latest existing vehicle if any
        Vehicule oldVehicule = null;
        if (moniteur.getAffectationsVehicules() != null && !moniteur.getAffectationsVehicules().isEmpty()) {
            AffectationVehicule latest = moniteur.getAffectationsVehicules().stream()
                .max(java.util.Comparator.comparing(AffectationVehicule::getDateAffectation))
                .orElse(null);
            if (latest != null) {
                oldVehicule = latest.getVehicule();
            }
        }

        // If the same vehicle is already assigned, do nothing
        if (oldVehicule != null && oldVehicule.getId().equals(vehiculeId)) {
            return;
        }

        // Reset old vehicle to DISPONIBLE
        if (oldVehicule != null) {
            oldVehicule.setStatut(com.autoecole.entity.enums.StatutVehicule.DISPONIBLE);
            vehiculeRepository.save(oldVehicule);
            // Optionally remove old affectations if you want to keep only 1
            // affectationVehiculeRepository.deleteAll(moniteur.getAffectationsVehicules());
            // moniteur.getAffectationsVehicules().clear();
        }

        Vehicule vehicule = vehiculeRepository.findById(vehiculeId)
                .orElseThrow(() -> new ResourceNotFoundException("Véhicule", "id", vehiculeId));

        AffectationVehicule affectation = AffectationVehicule.builder()
                .moniteur(moniteur)
                .vehicule(vehicule)
                .dateAffectation(java.time.LocalDate.now())
                .build();
        
        if (moniteur.getAffectationsVehicules() == null) {
            moniteur.setAffectationsVehicules(new ArrayList<>());
        }
        moniteur.getAffectationsVehicules().add(affectation);
        affectationVehiculeRepository.save(affectation);

        // Update new vehicle status
        vehicule.setStatut(com.autoecole.entity.enums.StatutVehicule.EN_UTILISATION);
        vehiculeRepository.save(vehicule);
    }

    private Employe findEmployeByIdAndRole(Long id, TypeRole role) {
        return switch (role) {
            case MONITEUR -> moniteurRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Moniteur", "id", id));
            case FORMATEUR_CODE -> formateurCodeRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Formateur Code", "id", id));
            case SECRETAIRE -> secretaireRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Secrétaire", "id", id));
            default -> throw new BusinessRuleException("Rôle employé invalide: " + role);
        };
    }

    private Employe saveEmploye(Employe employe, TypeRole role) {
        return switch (role) {
            case MONITEUR -> moniteurRepository.save((Moniteur) employe);
            case FORMATEUR_CODE -> formateurCodeRepository.save((FormateurCode) employe);
            case SECRETAIRE -> secretaireRepository.save((Secretaire) employe);
            default -> throw new BusinessRuleException("Rôle employé invalide: " + role);
        };
    }
}
