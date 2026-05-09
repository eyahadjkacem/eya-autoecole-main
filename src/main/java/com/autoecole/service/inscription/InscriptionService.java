package com.autoecole.service.inscription;

import com.autoecole.dto.request.InscriptionRequest;
import com.autoecole.dto.response.EleveResponse;
import com.autoecole.entity.*;
import com.autoecole.mapper.EleveMapper;
import com.autoecole.entity.enums.ModePaiement;
import com.autoecole.entity.enums.StatutContrat;
import com.autoecole.entity.enums.StatutPaiement;
import com.autoecole.exception.BusinessRuleException;
import com.autoecole.exception.ResourceNotFoundException;
import com.autoecole.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
@Service
@RequiredArgsConstructor
public class InscriptionService {

    private final EleveRepository eleveRepository;
    private final MoniteurRepository moniteurRepository;
    private final FormateurCodeRepository formateurCodeRepository;
    private final PermisRepository permisRepository;
    private final ContratRepository contratRepository;
    private final PaiementRepository paiementRepository;
    private final PasswordEncoder passwordEncoder;
    private final ContratService contratService;

    @Transactional
    public EleveResponse inscrireEleve(InscriptionRequest request) {

        Moniteur moniteur = moniteurRepository.findById(request.getMoniteurId())
                .orElseThrow(() -> new ResourceNotFoundException("Moniteur", "id", request.getMoniteurId()));
        Permis permis = permisRepository.findById(request.getPermisId())
                .orElseThrow(() -> new ResourceNotFoundException("Permis", "id", request.getPermisId()));

        FormateurCode formateurCode = null;
        if (request.getFormateurCodeId() != null) {
            formateurCode = formateurCodeRepository.findById(request.getFormateurCodeId())
                    .orElseThrow(() -> new ResourceNotFoundException("FormateurCode", "id", request.getFormateurCodeId()));
        }

        // Create student account
        Compte compte = Compte.builder()
                .login(request.getLogin())
                .motDePasse(passwordEncoder.encode(request.getMotDePasse()))
                .actif(true)
                .tentativesEchouees(0)
                .build();

        // 1. Vérifier les doublons
        if (eleveRepository.existsByEmail(request.getEmail())) {
            throw new BusinessRuleException("Un élève avec cet email existe déjà.");
        }
        if (eleveRepository.existsByCin(request.getCin())) {
            throw new BusinessRuleException("Un élève avec ce CIN existe déjà.");
        }

        // 2. Créer l'objet élève
        Eleve eleve = new Eleve();
        eleve.setCin(request.getCin());
        eleve.setNom(request.getNom());
        eleve.setPrenom(request.getPrenom());
        eleve.setEmail(request.getEmail());
        eleve.setTelephone(request.getTelephone());
        eleve.setDateNaissance(request.getDateNaissance());
        eleve.setAdresse(request.getAdresse());
        eleve.setDateInscription(LocalDate.now());
        eleve.setCompte(compte);

        // 3. Validation des règles métier pour le contrat (âge dynamique, Permis B préalable)
        // On le fait AVANT de sauvegarder quoi que ce soit en base
        contratService.validateNouveauContrat(eleve, permis, request.getDateObtentionPermisB());

        // 4. Si tout est OK, on sauvegarde
        eleveRepository.save(eleve);

        // Create contract with per-session tariffs (use defaults from config if not provided)
        String numeroContrat = "C-" + LocalDate.now().getYear() + "-" + String.format("%03d", contratRepository.count() + 1);
        BigDecimal tarifConduite = request.getTarifSeanceConduite() != null ? request.getTarifSeanceConduite() : new BigDecimal("50.000");
        BigDecimal tarifCode = request.getTarifSeanceCode() != null ? request.getTarifSeanceCode() : new BigDecimal("30.000");
        Contrat contrat = Contrat.builder()
                .numeroContrat(numeroContrat)
                .eleve(eleve)
                .moniteur(moniteur)
                .formateurCode(formateurCode)
                .permis(permis)
                .tarifSeanceConduite(tarifConduite)
                .tarifSeanceCode(tarifCode)
                .statut(StatutContrat.INSCRIT)
                .dateObtentionPermisB(request.getDateObtentionPermisB())
                .numeroPermisB(request.getNumeroPermisB())
                .build();
        contratRepository.save(contrat);

        // Register initial payment if avance > 0
        if (request.getAvance() != null && request.getAvance().compareTo(BigDecimal.ZERO) > 0) {
            String numeroRecu = "R-" + LocalDate.now().getYear() + "-" + String.format("%03d", paiementRepository.count() + 1);
            Paiement paiement = Paiement.builder()
                    .montant(request.getAvance())
                    .datePaiement(LocalDate.now())
                    .modePaiement(ModePaiement.ESPECES)
                    .statut(StatutPaiement.VALIDE)
                    .numeroRecu(numeroRecu)
                    .eleve(eleve)
                    .contrat(contrat)
                    .build();
            paiementRepository.save(paiement);
        }

        return EleveMapper.toResponse(eleve);
    }
}
