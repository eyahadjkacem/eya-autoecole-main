package com.autoecole.service.finance;

import com.autoecole.dto.request.PaiementRequest;
import com.autoecole.dto.response.PaiementResponse;
import com.autoecole.entity.Contrat;
import com.autoecole.entity.Eleve;
import com.autoecole.entity.Paiement;
import com.autoecole.entity.enums.StatutPaiement;
import com.autoecole.exception.ResourceNotFoundException;
import com.autoecole.repository.ContratRepository;
import com.autoecole.repository.EleveRepository;
import com.autoecole.repository.PaiementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PaiementService implements IPaiementService {

    private final PaiementRepository paiementRepository;
    private final EleveRepository eleveRepository;
    private final ContratRepository contratRepository;

    @Override
    @Transactional(readOnly = true)
    public List<PaiementResponse> getAll() {
        return paiementRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional
    public PaiementResponse create(PaiementRequest request) {
        Eleve eleve = eleveRepository.findById(request.getEleveId())
                .orElseThrow(() -> new ResourceNotFoundException("Élève", "id", request.getEleveId()));
        
        Contrat contrat = contratRepository.findById(request.getContratId())
                .orElseThrow(() -> new ResourceNotFoundException("Contrat", "id", request.getContratId()));

        String numeroRecu = "REC-" + System.currentTimeMillis();

        Paiement paiement = Paiement.builder()
                .montant(request.getMontant())
                .datePaiement(LocalDate.now())
                .modePaiement(request.getModePaiement())
                .statut(request.getStatut() != null ? request.getStatut() : StatutPaiement.VALIDE)
                .numeroRecu(numeroRecu)
                .remarques(request.getRemarques())
                .eleve(eleve)
                .contrat(contrat)
                .build();

        return toResponse(paiementRepository.save(paiement));
    }

    @Override
    @Transactional
    public PaiementResponse validerPaiement(Long id) {
        Paiement paiement = paiementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Paiement", "id", id));
        paiement.setStatut(StatutPaiement.VALIDE);
        return toResponse(paiementRepository.save(paiement));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaiementResponse> getByContrat(Long contratId) {
        return paiementRepository.findByContratId(contratId).stream()
                .map(this::toResponse)
                .toList();
    }

    private PaiementResponse toResponse(Paiement p) {
        return PaiementResponse.builder()
                .id(p.getId())
                .montant(p.getMontant())
                .datePaiement(p.getDatePaiement())
                .modePaiement(p.getModePaiement())
                .statut(p.getStatut())
                .numeroRecu(p.getNumeroRecu())
                .remarques(p.getRemarques())
                .eleveId(p.getEleve().getId())
                .eleveNom(p.getEleve().getPrenom() + " " + p.getEleve().getNom())
                .contratId(p.getContrat().getId())
                .contratNumero(p.getContrat().getNumeroContrat())
                .build();
    }
}
