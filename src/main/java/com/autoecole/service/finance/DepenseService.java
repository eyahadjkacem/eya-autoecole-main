package com.autoecole.service.finance;

import com.autoecole.dto.request.DepenseRequest;
import com.autoecole.dto.request.RemboursementRequest;
import com.autoecole.dto.response.DepenseResponse;
import com.autoecole.entity.Contrat;
import com.autoecole.entity.Depense;
import com.autoecole.entity.Eleve;
import com.autoecole.entity.Paiement;
import com.autoecole.entity.enums.StatutPaiement;
import com.autoecole.entity.enums.TypeDepense;
import com.autoecole.exception.BusinessRuleException;
import com.autoecole.exception.ResourceNotFoundException;
import com.autoecole.repository.ContratRepository;
import com.autoecole.repository.DepenseRepository;
import com.autoecole.repository.PaiementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DepenseService implements IDepenseService {

    private final DepenseRepository depenseRepository;
    private final PaiementRepository paiementRepository;
    private final ContratRepository contratRepository;

    @Override
    @Transactional(readOnly = true)
    public List<DepenseResponse> getAll() {
        return depenseRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional
    public DepenseResponse create(DepenseRequest request) {
        Depense depense = Depense.builder()
                .type(request.getType())
                .montant(request.getMontant())
                .dateDepense(request.getDateDepense())
                .description(request.getDescription())
                .modePaiement(request.getModePaiement())
                .build();
        return toResponse(depenseRepository.save(depense));
    }

    @Override
    @Transactional
    public DepenseResponse rembourser(RemboursementRequest request) {
        Contrat contrat = contratRepository.findById(request.getContratId())
                .orElseThrow(() -> new ResourceNotFoundException("Contrat", "id", request.getContratId()));

        Eleve eleve = contrat.getEleve();

        // Vérifier le solde disponible
        BigDecimal totalPaye = calculerTotalPaye(contrat);
        BigDecimal totalDejaRembourse = calculerTotalDejaRembourse(contrat);
        BigDecimal solde = totalPaye.subtract(totalDejaRembourse);

        BigDecimal montantRemboursement = request.getMontant();

        if (montantRemboursement.compareTo(solde) > 0) {
            throw new BusinessRuleException(
                    String.format("Le montant du remboursement (%s TND) dépasse le solde disponible (%s TND)",
                            montantRemboursement, solde));
        }

        Depense remboursement = Depense.builder()
                .type(TypeDepense.REMBOURSEMENT)
                .montant(montantRemboursement)
                .dateDepense(LocalDate.now())
                .description(buildDescription(eleve, contrat, request.getMotif()))
                .modePaiement(request.getModePaiement())
                .contrat(contrat)
                .build();

        return toResponse(depenseRepository.save(remboursement));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        depenseRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DepenseResponse> getByContrat(Long contratId) {
        return depenseRepository.findByContratId(contratId).stream()
                .map(this::toResponse)
                .toList();
    }

    private BigDecimal calculerTotalPaye(Contrat contrat) {
        return paiementRepository.findByContratId(contrat.getId()).stream()
                .filter(p -> p.getStatut() == StatutPaiement.VALIDE)
                .map(Paiement::getMontant)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal calculerTotalDejaRembourse(Contrat contrat) {
        return depenseRepository.findByContratIdAndType(contrat.getId(), TypeDepense.REMBOURSEMENT)
                .stream()
                .map(Depense::getMontant)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private String buildDescription(Eleve eleve, Contrat contrat, String motif) {
        return String.format("Remboursement à %s %s - Contrat: %s - Motif: %s",
                eleve.getPrenom(),
                eleve.getNom(),
                contrat.getNumeroContrat(),
                motif != null && !motif.isEmpty() ? motif : "Non spécifié");
    }

    private DepenseResponse toResponse(Depense d) {
        return DepenseResponse.builder()
                .id(d.getId())
                .type(d.getType())
                .montant(d.getMontant())
                .dateDepense(d.getDateDepense())
                .description(d.getDescription())
                .modePaiement(d.getModePaiement())
                .eleveId(d.getContrat() != null ? d.getContrat().getEleve().getId() : null)
                .eleveNom(d.getContrat() != null
                        ? d.getContrat().getEleve().getPrenom() + " " + d.getContrat().getEleve().getNom()
                        : null)
                .contratId(d.getContrat() != null ? d.getContrat().getId() : null)
                .contratNumero(d.getContrat() != null ? d.getContrat().getNumeroContrat() : null)
                .build();
    }
}
