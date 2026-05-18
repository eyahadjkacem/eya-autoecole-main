package com.autoecole.service.utilisateur;

import com.autoecole.dto.request.EleveRequest;
import com.autoecole.dto.response.EleveResponse;
import com.autoecole.entity.*;
import com.autoecole.entity.enums.StatutEleve;
import com.autoecole.entity.enums.StatutSeance;
import com.autoecole.exception.BusinessRuleException;
import com.autoecole.exception.ResourceNotFoundException;
import com.autoecole.mapper.EleveMapper;
import com.autoecole.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EleveService implements IEleveService {

    private final EleveRepository eleveRepository;
    private final CompteRepository compteRepository;
    private final PasswordEncoder passwordEncoder;
    private final SeanceConduiteRepository seanceConduiteRepository;
    private final InscriptionSeanceRepository inscriptionSeanceRepository;
    private final NotificationService notificationService;
    private final ContratRepository contratRepository;

    @Transactional(readOnly = true)
    public Page<EleveResponse> getAllEleves(Pageable pageable) {
        return eleveRepository.findAll(pageable)
                .map(EleveMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<EleveResponse> getElevesByStatut(StatutEleve statut, Pageable pageable) {
        return eleveRepository.findByStatut(statut, pageable)
                .map(EleveMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<EleveResponse> searchEleves(String query, Pageable pageable) {
        return eleveRepository.findByNomContainingIgnoreCaseOrPrenomContainingIgnoreCase(query, query, pageable)
                .map(EleveMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public List<EleveResponse> getElevesByFormateurCode(Long formateurId) {
        return eleveRepository.findByFormateurCodeId(formateurId).stream()
                .map(EleveMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<EleveResponse> getElevesByMoniteur(Long moniteurId) {
        return eleveRepository.findByMoniteurId(moniteurId).stream()
                .map(EleveMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public EleveResponse getEleveById(Long id) {
        Eleve eleve = findEleveById(id);
        return EleveMapper.toResponse(eleve);
    }

    @Transactional
    public EleveResponse updateEleve(Long id, EleveRequest request) {
        Eleve eleve = findEleveById(id);

        // Cannot modify archived student
        if (eleve.getStatut() == StatutEleve.ARCHIVE) {
            throw new BusinessRuleException("Impossible de modifier un dossier archivé");
        }

        eleve.setCin(request.getCin());
        eleve.setNom(request.getNom());
        eleve.setPrenom(request.getPrenom());
        eleve.setEmail(request.getEmail());
        eleve.setTelephone(request.getTelephone());
        eleve.setDateNaissance(request.getDateNaissance());
        eleve.setAdresse(request.getAdresse());
        eleve.setDateObtentionPermisB(request.getDateObtentionPermisB());

        if (eleve.getCompte() != null) {
            if (request.getLogin() != null && !request.getLogin().equals("unchanged") && !eleve.getCompte().getLogin().equals(request.getLogin())) {
                if (compteRepository.existsByLogin(request.getLogin())) {
                    throw new BusinessRuleException("Ce login est déjà utilisé par un autre compte");
                }
                eleve.getCompte().setLogin(request.getLogin());
            }
            if (request.getMotDePasse() != null && !request.getMotDePasse().equals("unchanged") && !request.getMotDePasse().isBlank()) {
                eleve.getCompte().setMotDePasse(passwordEncoder.encode(request.getMotDePasse()));
            }
        }

        return EleveMapper.toResponse(eleveRepository.save(eleve));
    }

    @Transactional
    public void archiverEleve(Long id) {
        Eleve eleve = findEleveById(id);
        eleve.setStatut(StatutEleve.ARCHIVE);
        if (eleve.getCompte() != null) {
            eleve.getCompte().setActif(false);
        }

        // Règle métier: Désactivation élève
        // 1. Annuler les séances de conduite futures
        List<Contrat> activeContrats = contratRepository.findByEleveId(id).stream()
                .filter(c -> c.getStatut() != null && c.getStatut().isActif()).toList();

        for (Contrat c : activeContrats) {
            List<SeanceConduite> futureConduite = seanceConduiteRepository.findByContratId(c.getId()).stream()
                    .filter(s -> s.getDateDebut().isAfter(LocalDateTime.now()) 
                            && s.getStatut() == StatutSeance.PLANIFIEE)
                    .toList();
            
            for (SeanceConduite s : futureConduite) {
                s.setStatut(StatutSeance.ANNULEE);
                seanceConduiteRepository.save(s);
                if (c.getMoniteur() != null) {
                    notificationService.notifierMoniteurDesactivationEleve(c.getMoniteur(), eleve);
                }
            }

            // 2. Désinscrire des séances de code futures
            List<InscriptionSeance> futureCode = inscriptionSeanceRepository.findByContratId(c.getId()).stream()
                    .filter(i -> i.getSeanceCode().getDateDebut().isAfter(LocalDateTime.now())
                            && i.getStatutPresence() == null)
                    .toList();

            for (InscriptionSeance i : futureCode) {
                // On peut soit supprimer l'inscription, soit changer son statut
                // Ici on choisit de désinscrire (supprimer l'entrée pour libérer la place)
                inscriptionSeanceRepository.delete(i);
                if (c.getFormateurCode() != null) {
                    notificationService.notifierFormateurCodeDesactivationEleve(c.getFormateurCode(), eleve);
                }
            }
        }

        eleveRepository.save(eleve);
    }

    @Transactional
    public void reactiverEleve(Long id) {
        Eleve eleve = findEleveById(id);
        eleve.setStatut(StatutEleve.ACTIF);
        if (eleve.getCompte() != null) {
            eleve.getCompte().setActif(true);
        }
        eleveRepository.save(eleve);
    }

    private Eleve findEleveById(Long id) {
        return eleveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Élève", "id", id));
    }
}
