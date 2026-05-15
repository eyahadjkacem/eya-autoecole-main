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
    private final com.autoecole.repository.UtilisateurRepository utilisateurRepository;
    private final IContratService contratService;
    private final IPaiementService paiementService;
    private final PasswordEncoder passwordEncoder;
    private final com.autoecole.service.utilisateur.INotificationService notificationService;

    @Override
    @Transactional
    public EleveResponse inscrireEleve(InscriptionRequest request) {
        // 0. Vérifications d'existence
        if (compteRepository.existsByLogin(request.getLogin())) {
            throw new com.autoecole.exception.BusinessRuleException("Ce login est déjà utilisé par un autre utilisateur");
        }
        if (utilisateurRepository.existsByCin(request.getCin())) {
            throw new com.autoecole.exception.BusinessRuleException("Un utilisateur avec ce CIN existe déjà");
        }
        if (request.getEmail() != null && !request.getEmail().isBlank() && utilisateurRepository.existsByEmail(request.getEmail())) {
            throw new com.autoecole.exception.BusinessRuleException("Cet email est déjà utilisé par un autre utilisateur");
        }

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
        
        // Gérer la date d'inscription réelle pour les anciens élèves
        if (request.isDejaInscrit() && request.getDateInscriptionReelle() != null) {
            eleve.setDateInscription(request.getDateInscriptionReelle());
        } else {
            eleve.setDateInscription(java.time.LocalDate.now());
        }
        
        eleve.setCompte(compte);
        eleve = eleveRepository.save(eleve);

        // 3. Envoyer la notification de bienvenue avec les identifiants (seulement si nouveau)
        if (!request.isDejaInscrit()) {
            String message = String.format(
                "Bienvenue %s %s ! Votre inscription a été validée.\n\n" +
                "Voici vos identifiants pour accéder à votre espace :\n" +
                "Login : %s\n" +
                "Mot de passe : %s\n\n" +
                "Vous pouvez vous connecter à l'adresse : http://localhost:5173",
                eleve.getPrenom(), eleve.getNom(), request.getLogin(), request.getMotDePasse()
            );
            notificationService.saveAndNotify(compte, "Bienvenue à l'Auto-École 🚗", message);
        }

        // 4. Créer le contrat avec l'historique éventuel
        ContratRequest contratRequest = new ContratRequest();
        contratRequest.setEleveId(eleve.getId());
        contratRequest.setMoniteurId(request.getMoniteurId());
        contratRequest.setPermisId(request.getPermisId());
        contratRequest.setTarifSeanceConduite(request.getTarifSeanceConduite());
        contratRequest.setTarifSeanceCode(request.getTarifSeanceCode());
        contratRequest.setFormateurCodeId(request.getFormateurCodeId());
        contratRequest.setDateObtentionPermisB(request.getDateObtentionPermisB());
        contratRequest.setNumeroPermisB(request.getNumeroPermisB());
        
        // Paramètres historiques
        if (request.isDejaInscrit()) {
            contratRequest.setSoldeInitial(request.getSoldeInitial());
            contratRequest.setDateDebutContrat(request.getDateDebutContrat());
            
            // Déterminer le statut à partir du statut choisi dans la liste déroulante
            if (request.getStatutInitial() != null) {
                contratRequest.setStatut(request.getStatutInitial());
            } else {
                contratRequest.setStatut(com.autoecole.entity.enums.StatutContrat.EN_FORMATION);
            }
        }
        
        var contratResponse = contratService.create(contratRequest);

        // 5. Si avance > 0, créer un paiement (seulement si nouveau ou si l'utilisateur veut tracer l'avance)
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
