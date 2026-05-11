package com.autoecole.service.inscription;

import com.autoecole.dto.request.ContratRequest;
import com.autoecole.dto.request.InscriptionRequest;
import com.autoecole.dto.request.PaiementRequest;
import com.autoecole.dto.response.EleveResponse;
import com.autoecole.entity.Compte;
import com.autoecole.entity.Eleve;
import com.autoecole.entity.enums.ModePaiement;
import com.autoecole.entity.enums.StatutEleve;
import com.autoecole.entity.enums.TypeRole;
import com.autoecole.mapper.EleveMapper;
import com.autoecole.repository.CompteRepository;
import com.autoecole.repository.EleveRepository;
import com.autoecole.service.finance.IPaiementService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class InscriptionService implements IInscriptionService {

    private final EleveRepository eleveRepository;
    private final CompteRepository compteRepository;
    private final IContratService contratService;
    private final IPaiementService paiementService;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public EleveResponse inscrireEleve(InscriptionRequest request) {
        // 1. Créer le compte
        Compte compte = Compte.builder()
                .login(request.getLogin())
                .motDePasse(passwordEncoder.encode(request.getMotDePasse()))
                .roleOverride(TypeRole.ELEVE)
                .actif(true)
                .build();
        compte = compteRepository.save(compte);

        // 2. Créer l'élève
        Eleve eleve = new Eleve();
        eleve.setNom(request.getNom());
        eleve.setPrenom(request.getPrenom());
        eleve.setCin(request.getCin());
        eleve.setTelephone(request.getTelephone());
        eleve.setEmail(request.getEmail());
        eleve.setDateNaissance(request.getDateNaissance());
        eleve.setAdresse(request.getAdresse());
        eleve.setStatut(StatutEleve.ACTIF);
        eleve.setCompte(compte);
        eleve = eleveRepository.save(eleve);

        // 3. Créer le contrat
        ContratRequest contratRequest = new ContratRequest();
        contratRequest.setEleveId(eleve.getId());
        contratRequest.setMoniteurId(request.getMoniteurId());
        contratRequest.setPermisId(request.getPermisId());
        contratRequest.setTarifSeanceConduite(request.getTarifSeanceConduite());
        contratRequest.setTarifSeanceCode(request.getTarifSeanceCode());
        contratRequest.setFormateurCodeId(request.getFormateurCodeId());
        contratRequest.setDateObtentionPermisB(request.getDateObtentionPermisB());
        contratRequest.setNumeroPermisB(request.getNumeroPermisB());
        
        var contratResponse = contratService.create(contratRequest);

        // 4. Si avance > 0, créer un paiement
        if (request.getAvance() != null && request.getAvance().compareTo(BigDecimal.ZERO) > 0) {
            PaiementRequest paiementRequest = new PaiementRequest();
            paiementRequest.setEleveId(eleve.getId());
            paiementRequest.setContratId(contratResponse.getId());
            paiementRequest.setMontant(request.getAvance());
            paiementRequest.setModePaiement(ModePaiement.ESPECES); // Par défaut espèces pour l'inscription
            paiementRequest.setRemarques("Avance lors de l'inscription");
            paiementService.create(paiementRequest);
        }

        return EleveMapper.toResponse(eleve);
    }
}
