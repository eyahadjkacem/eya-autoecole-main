package com.autoecole.service.inscription;

import com.autoecole.dto.request.ContratRequest;
import com.autoecole.dto.response.ContratResponse;
import com.autoecole.dto.response.SeanceHistoriqueDTO;
import com.autoecole.entity.*;
import com.autoecole.entity.enums.StatutContrat;
import com.autoecole.entity.enums.StatutExamenCode;
import com.autoecole.entity.enums.StatutExamenConduite;
import com.autoecole.entity.enums.StatutPresence;
import com.autoecole.entity.enums.StatutPaiement;
import com.autoecole.entity.enums.StatutSeance;
import com.autoecole.entity.enums.TypeDepense;
import com.autoecole.exception.BusinessRuleException;
import com.autoecole.exception.ResourceNotFoundException;
import com.autoecole.repository.*;
import com.autoecole.service.utilisateur.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ContratService implements IContratService {

    private final ContratRepository contratRepository;
    private final EleveRepository eleveRepository;
    private final MoniteurRepository moniteurRepository;
    private final FormateurCodeRepository formateurCodeRepository;
    private final PermisRepository permisRepository;
    private final SeanceConduiteRepository seanceConduiteRepository;
    private final InscriptionSeanceRepository inscriptionSeanceRepository;
    private final ExamenConduiteRepository examenConduiteRepository;
    private final InscriptionExamenCodeRepository inscriptionExamenCodeRepository;
    private final ConfigurationSeanceRepository configurationSeanceRepository;
    private final PaiementRepository paiementRepository;
    private final DepenseRepository depenseRepository;
    private final NotificationService notificationService;

    @Transactional(readOnly = true)
    public List<ContratResponse> getAll() {
        return contratRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ContratResponse> getByEleve(Long eleveId) {
        return contratRepository.findByEleveId(eleveId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ContratResponse> getContratsByMoniteur(Long moniteurId) {
        return contratRepository.findByMoniteurId(moniteurId).stream()
                .filter(c -> c.getStatut().isActif())
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ContratResponse> getContratsByFormateurCode(Long formateurId) {
        return contratRepository.findByFormateurCodeId(formateurId).stream()
                .filter(c -> c.getStatut().isActif())
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ContratResponse getById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public ContratResponse create(ContratRequest request) {
        Eleve eleve = eleveRepository.findById(request.getEleveId())
                .orElseThrow(() -> new ResourceNotFoundException("Élève", "id", request.getEleveId()));
        Moniteur moniteur = moniteurRepository.findById(request.getMoniteurId())
                .orElseThrow(() -> new ResourceNotFoundException("Moniteur", "id", request.getMoniteurId()));
        Permis permis = permisRepository.findById(request.getPermisId())
                .orElseThrow(() -> new ResourceNotFoundException("Permis", "id", request.getPermisId()));

        FormateurCode formateurCode = null;
        if (request.getFormateurCodeId() != null) {
            formateurCode = formateurCodeRepository.findById(request.getFormateurCodeId())
                    .orElseThrow(() -> new ResourceNotFoundException("FormateurCode", "id", request.getFormateurCodeId()));
        }

        // 1. Enregistrement de la date de permis B sur l'élève (si fournie)
        // On le fait AVANT la validation pour que l'info soit mémorisée
        if (request.getDateObtentionPermisB() != null) {
            eleve.setDateObtentionPermisB(request.getDateObtentionPermisB());
            eleveRepository.save(eleve); 
        }

        // 2. Vérification rigoureuse des règles métier (âge et permis B préalable)
        validateNouveauContrat(eleve, permis, request.getDateObtentionPermisB());

        // 3. Création du contrat
        String numero = "C-" + LocalDate.now().getYear() + "-" + String.format("%03d", contratRepository.count() + 1);

        Contrat contrat = Contrat.builder()
                .numeroContrat(numero)
                .eleve(eleve)
                .moniteur(moniteur)
                .formateurCode(formateurCode)
                .permis(permis)
                .tarifSeanceConduite(request.getTarifSeanceConduite())
                .tarifSeanceCode(request.getTarifSeanceCode())
                .statut(request.getStatut() != null ? request.getStatut() : StatutContrat.EN_FORMATION)
                .soldeInitial(request.getSoldeInitial() != null ? request.getSoldeInitial() : BigDecimal.ZERO)
                .dateDebutContrat(request.getDateDebutContrat() != null ? request.getDateDebutContrat() : LocalDate.now())
                .build();

        return toResponse(contratRepository.save(contrat));
    }

    @Transactional
    public ContratResponse update(Long id, ContratRequest request) {
        Contrat contrat = findById(id);
        if (contrat.getStatut().isTermine()) {
            throw new BusinessRuleException("Impossible de modifier un contrat terminé");
        }

        Moniteur moniteur = moniteurRepository.findById(request.getMoniteurId())
                .orElseThrow(() -> new ResourceNotFoundException("Moniteur", "id", request.getMoniteurId()));
        
        // Règle métier: Changement de moniteur
        Moniteur ancienMoniteur = contrat.getMoniteur();
        if (ancienMoniteur != null && !ancienMoniteur.getId().equals(moniteur.getId())) {
            // 1. Annuler les séances futures
            List<SeanceConduite> futureSessions = seanceConduiteRepository.findByContratId(contrat.getId()).stream()
                    .filter(s -> s.getDateDebut().isAfter(LocalDateTime.now()) 
                            && s.getStatut() == StatutSeance.PLANIFIEE)
                    .toList();
            
            for (SeanceConduite s : futureSessions) {
                s.setStatut(StatutSeance.ANNULEE);
                seanceConduiteRepository.save(s);
            }

            // 2. Notifications
            notificationService.notifierEleveChangementMoniteur(
                    contrat.getEleve(), 
                    ancienMoniteur.getPrenom() + " " + ancienMoniteur.getNom(), 
                    moniteur.getPrenom() + " " + moniteur.getNom()
            );
            notificationService.notifierAncienMoniteurReaffectation(ancienMoniteur, contrat.getEleve());
            notificationService.notifierNouveauMoniteurAssignation(moniteur, contrat.getEleve());
        }

        Permis permis = permisRepository.findById(request.getPermisId())
                .orElseThrow(() -> new ResourceNotFoundException("Permis", "id", request.getPermisId()));

        FormateurCode formateurCode = null;
        if (request.getFormateurCodeId() != null) {
            formateurCode = formateurCodeRepository.findById(request.getFormateurCodeId())
                    .orElseThrow(() -> new ResourceNotFoundException("FormateurCode", "id", request.getFormateurCodeId()));
        }

        contrat.setMoniteur(moniteur);
        contrat.setFormateurCode(formateurCode);
        contrat.setPermis(permis);
        contrat.setTarifSeanceConduite(request.getTarifSeanceConduite());
        contrat.setTarifSeanceCode(request.getTarifSeanceCode());
        if (request.getStatut() != null) {
            contrat.setStatut(request.getStatut());
        }
        if (request.getSoldeInitial() != null) {
            contrat.setSoldeInitial(request.getSoldeInitial());
        }
        if (request.getDateDebutContrat() != null) {
            contrat.setDateDebutContrat(request.getDateDebutContrat());
        }

        if (request.getDateObtentionPermisB() != null) {
            contrat.getEleve().setDateObtentionPermisB(request.getDateObtentionPermisB());
        }

        return toResponse(contratRepository.save(contrat));
    }

    @Transactional
    public void terminate(Long id) {
        Contrat contrat = findById(id);
        if (contrat.getStatut().isTermine()) {
            throw new BusinessRuleException("Ce contrat est déjà terminé");
        }
        contrat.setStatut(StatutContrat.ANNULE);
        contratRepository.save(contrat);
    }

    @Transactional
    public void archive(Long id) {
        Contrat contrat = findById(id);
        contrat.setStatut(StatutContrat.ARCHIVE);
        contratRepository.save(contrat);
    }

    @Transactional
    public ContratResponse updateStatut(Long id, StatutContrat nouveauStatut) {
        Contrat contrat = findById(id);
        if (contrat.getStatut().isTermine()) {
            throw new BusinessRuleException("Impossible de modifier le statut d'un contrat terminé");
        }

        // Règle métier: Transition automatique PARK_REUSSI -> PERMIS_OBTENU
        if (nouveauStatut == StatutContrat.PARK_REUSSI) {
            contrat.setStatut(StatutContrat.PERMIS_OBTENU);
            if ("B".equalsIgnoreCase(contrat.getPermis().getCode())) {
                contrat.getEleve().setDateObtentionPermisB(LocalDate.now());
            }
            notificationService.notifierPermisObtenu(contrat.getEleve(), contrat.getPermis().getLibelle());
        } else {
            contrat.setStatut(nouveauStatut);
        }

        return toResponse(contratRepository.save(contrat));
    }

    /**
     * Récupère la date d'obtention du permis B pour un élève
     */
    public LocalDate getDateObtentionPermisB(Eleve eleve) {
        if (eleve.getDateObtentionPermisB() != null) {
            return eleve.getDateObtentionPermisB();
        }

        // Chercher un contrat PERMIS_OBTENU pour permis B dans l'auto-école
        var permisBContrat = contratRepository.findFirstByEleveIdAndPermisCodeAndStatut(
                eleve.getId(), "B", StatutContrat.PERMIS_OBTENU);

        if (permisBContrat.isPresent()) {
            Contrat contrat = permisBContrat.get();
            if (contrat.getUpdatedAt() != null) return contrat.getUpdatedAt().toLocalDate();
            return null;
        }

        return null;
    }

    /**
     * Règle métier : vérifie qu'un élève peut créer un nouveau contrat pour un permis donné.
     */
    public void validateNouveauContrat(Eleve eleve, Permis permis, LocalDate dateSaisiePermisB) {
        // 1. Vérifier l'âge minimum requis
        Integer age = eleve.getAge();
        if (age == null || !permis.verifierEligibilite(age)) {
            throw new BusinessRuleException(
                String.format("L'élève n'a pas l'âge légal requis (%d ans minimum) pour le permis %s.", 
                              permis.getAgeMinimum(), permis.getLibelle())
            );
        }

        // 2. Vérifier la règle des "2 ans de Permis B préalable" pour les permis lourds
        List<String> permisLourds = List.of("C", "C+E", "D", "D+E", "B+E");
        if (permisLourds.contains(permis.getCode().toUpperCase())) {
            LocalDate datePermisB = dateSaisiePermisB != null ? dateSaisiePermisB : eleve.getDateObtentionPermisB();
            
            if (datePermisB == null) {
                throw new BusinessRuleException(
                    "L'obtention du permis B est obligatoire pour s'inscrire à un permis lourd (" + permis.getLibelle() + ")."
                );
            }

            // Calcul précis de l'ancienneté (doit être >= 2 ans)
            long anneesAnciennete = java.time.Period.between(datePermisB, LocalDate.now()).getYears();
            
            if (anneesAnciennete < 2) {
                throw new BusinessRuleException(
                    String.format("L'élève n'a que %d an(s) d'ancienneté de permis B. " +
                    "Il faut minimum 2 ans pour s'inscrire au permis %s.", 
                    anneesAnciennete, permis.getLibelle())
                );
            }
        }

        List<Contrat> existants = contratRepository.findByEleveId(eleve.getId()).stream()
                .filter(c -> c.getPermis() != null && c.getPermis().getId().equals(permis.getId()))
                .toList();

        if (existants.isEmpty()) return;

        // Vérifier qu'aucun contrat actif n'existe déjà
        boolean hasActif = existants.stream().anyMatch(c -> c.getStatut().isActif());
        if (hasActif) {
            throw new BusinessRuleException(
                "Impossible de créer un nouveau contrat. L'élève a déjà un contrat actif pour le permis " + permis.getLibelle()
            );
        }

        // Vérifier si le permis a déjà été obtenu (Bloque pour TOUS les permis)
        boolean dejaObtenu = existants.stream()
                .anyMatch(c -> c.getStatut() == StatutContrat.PERMIS_OBTENU);

        if (dejaObtenu) {
            throw new BusinessRuleException(
                "Impossible de créer un nouveau contrat. L'élève a déjà obtenu son permis " + permis.getLibelle()
            );
        }
    }

    @Override
    @Transactional(readOnly = true)
    public BigDecimal calculateSolde(Long contratId) {
        Contrat contrat = findById(contratId);
        BigDecimal montantTotal = calculateMontantTotal(contrat);
        
        var paiementsContrat = paiementRepository.findByContratId(contratId);
        BigDecimal totalPaye = paiementsContrat.stream()
                .filter(p -> p.getStatut() == StatutPaiement.VALIDE)
                .map(Paiement::getMontant)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalRembourse = depenseRepository.findByContratIdAndType(contratId, TypeDepense.REMBOURSEMENT).stream()
                .map(Depense::getMontant)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal soldeInitial = contrat.getSoldeInitial() != null ? contrat.getSoldeInitial() : BigDecimal.ZERO;
        
        return soldeInitial.add(totalPaye).subtract(totalRembourse).subtract(montantTotal);
    }

    private BigDecimal calculateMontantTotal(Contrat c) {
        BigDecimal tarifConduite = c.getTarifSeanceConduite() != null ? c.getTarifSeanceConduite() : BigDecimal.ZERO;
        BigDecimal tarifCode = c.getTarifSeanceCode() != null ? c.getTarifSeanceCode() : BigDecimal.ZERO;

        int nbConduite = (int) seanceConduiteRepository.findByContratId(c.getId()).stream()
                .filter(s -> s.getStatutPresenceEleve() == StatutPresence.PRESENT)
                .count();

        int nbCode = (int) inscriptionSeanceRepository.findByContratId(c.getId()).stream()
                .filter(i -> i.getStatutPresence() == StatutPresence.PRESENT)
                .count();

        BigDecimal totalConduite = tarifConduite.multiply(BigDecimal.valueOf(nbConduite));
        BigDecimal totalCode = tarifCode.multiply(BigDecimal.valueOf(nbCode));

        BigDecimal totalExamens = BigDecimal.ZERO;
        ConfigurationSeance config = configurationSeanceRepository.findAll().stream().findFirst().orElse(null);
        if (config != null) {
            long nbExamensConduite = examenConduiteRepository.findByContratId(c.getId()).stream()
                    .filter(e -> e.getStatut() != StatutExamenConduite.PLANIFIE)
                    .count();
            long nbExamensCode = inscriptionExamenCodeRepository.findByContratId(c.getId()).stream()
                    .filter(e -> e.getStatut() != StatutExamenCode.PLANIFIE)
                    .count();

            if (nbExamensConduite > 0 && config.getTarifExamenCirculation() != null) {
                totalExamens = totalExamens.add(config.getTarifExamenCirculation().multiply(BigDecimal.valueOf(nbExamensConduite)));
            }
            if (nbExamensCode > 0 && config.getTarifExamenCode() != null) {
                totalExamens = totalExamens.add(config.getTarifExamenCode().multiply(BigDecimal.valueOf(nbExamensCode)));
            }
        }

        return totalConduite.add(totalCode).add(totalExamens);
    }

    private Contrat findById(Long id) {
        return contratRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contrat", "id", id));
    }

    private ContratResponse toResponse(Contrat c) {
        BigDecimal tarifConduite = c.getTarifSeanceConduite() != null ? c.getTarifSeanceConduite() : BigDecimal.ZERO;
        BigDecimal tarifCode = c.getTarifSeanceCode() != null ? c.getTarifSeanceCode() : BigDecimal.ZERO;

        // Count completed driving sessions (PRESENT only)
        int nbConduite = (int) seanceConduiteRepository.findByContratId(c.getId()).stream()
                .filter(s -> s.getStatutPresenceEleve() == StatutPresence.PRESENT)
                .count();

        // Count and collect absent driving sessions
        List<LocalDate> datesAbsencesConduite = seanceConduiteRepository.findByContratId(c.getId()).stream()
                .filter(s -> s.getStatutPresenceEleve() == StatutPresence.ABSENT)
                .map(s -> s.getDateDebut().toLocalDate())
                .toList();
        int nbConduiteAbsent = datesAbsencesConduite.size();

        // Count attended code sessions (PRESENT only)
        int nbCode = (int) inscriptionSeanceRepository.findByContratId(c.getId()).stream()
                .filter(i -> i.getStatutPresence() == StatutPresence.PRESENT)
                .count();

        // Count and collect absent code sessions
        List<LocalDate> datesAbsencesCode = inscriptionSeanceRepository.findByContratId(c.getId()).stream()
                .filter(i -> i.getStatutPresence() == StatutPresence.ABSENT)
                .map(i -> i.getSeanceCode().getDateDebut().toLocalDate())
                .toList();
        int nbCodeAbsent = datesAbsencesCode.size();

        // Build complete session history
        List<SeanceHistoriqueDTO> historiqueSeances = new ArrayList<>();
        
        // Add driving sessions
        seanceConduiteRepository.findByContratId(c.getId()).forEach(s -> {
            historiqueSeances.add(SeanceHistoriqueDTO.builder()
                    .id(s.getId())
                    .date(s.getDateDebut().toLocalDate())
                    .type("CONDUITE")
                    .statutPresence(s.getStatutPresenceEleve() != null ? s.getStatutPresenceEleve().name() : "EN_ATTENTE")
                    .statutSeance(s.getStatut() != null ? s.getStatut().name() : "PLANIFIEE")
                    .build());
        });
        
        // Add code sessions
        inscriptionSeanceRepository.findByContratId(c.getId()).forEach(i -> {
            historiqueSeances.add(SeanceHistoriqueDTO.builder()
                    .id(i.getId())
                    .date(i.getSeanceCode().getDateDebut().toLocalDate())
                    .type("CODE")
                    .statutPresence(i.getStatutPresence() != null ? i.getStatutPresence().name() : "EN_ATTENTE")
                    .statutSeance(i.getSeanceCode().getStatut() != null ? i.getSeanceCode().getStatut().name() : "PLANIFIEE")
                    .build());
        });
        
        // Sort by date descending
        historiqueSeances.sort((s1, s2) -> s2.getDate().compareTo(s1.getDate()));

        BigDecimal totalConduite = tarifConduite.multiply(BigDecimal.valueOf(nbConduite));
        BigDecimal totalCode = tarifCode.multiply(BigDecimal.valueOf(nbCode));
        BigDecimal montantTotal = calculateMontantTotal(c);
        BigDecimal solde = calculateSolde(c.getId());

        var paiementsContrat = paiementRepository.findByContratId(c.getId());
        BigDecimal totalPaye = paiementsContrat.stream()
                .filter(p -> p.getStatut() == StatutPaiement.VALIDE)
                .map(Paiement::getMontant)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalRembourse = depenseRepository.findByContratIdAndType(c.getId(), TypeDepense.REMBOURSEMENT).stream()
                .map(Depense::getMontant)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return ContratResponse.builder()
                .id(c.getId())
                .numeroContrat(c.getNumeroContrat())
                .statut(c.getStatut())
                .termine(c.getStatut().isTermine())
                .tarifSeanceConduite(tarifConduite)
                .tarifSeanceCode(tarifCode)
                .nbSeancesConduite(nbConduite)
                .nbSeancesCode(nbCode)
                .nbSeancesConduiteAbsent(nbConduiteAbsent)
                .nbSeancesCodeAbsent(nbCodeAbsent)
                .datesAbsencesConduite(datesAbsencesConduite)
                .datesAbsencesCode(datesAbsencesCode)
                .historiqueSeances(historiqueSeances)
                .totalConduite(totalConduite)
                .totalCode(totalCode)
                .totalExamens(montantTotal.subtract(totalConduite).subtract(totalCode))
                .montantTotal(montantTotal)
                .totalPaye(totalPaye)
                .totalRembourse(totalRembourse)
                .solde(solde)
                .eleveId(c.getEleve() != null ? c.getEleve().getId() : null)
                .eleveNom(c.getEleve() != null ? c.getEleve().getPrenom() + " " + c.getEleve().getNom() : null)
                .eleveTelephone(c.getEleve() != null ? c.getEleve().getTelephone() : null)
                .eleveEmail(c.getEleve() != null ? c.getEleve().getEmail() : null)
                .moniteurId(c.getMoniteur() != null ? c.getMoniteur().getId() : null)
                .moniteurNom(c.getMoniteur() != null ? c.getMoniteur().getPrenom() + " " + c.getMoniteur().getNom() : null)
                .permisId(c.getPermis() != null ? c.getPermis().getId() : null)
                .permisLibelle(c.getPermis() != null ? c.getPermis().getLibelle() : null)
                .formateurCodeId(c.getFormateurCode() != null ? c.getFormateurCode().getId() : null)
                .formateurCodeNom(c.getFormateurCode() != null ? c.getFormateurCode().getPrenom() + " " + c.getFormateurCode().getNom() : null)
                .dateObtentionPermisB(c.getEleve() != null ? c.getEleve().getDateObtentionPermisB() : null)
                .soldeInitial(c.getSoldeInitial())
                .dateDebutContrat(c.getDateDebutContrat())
                .build();
    }
}
