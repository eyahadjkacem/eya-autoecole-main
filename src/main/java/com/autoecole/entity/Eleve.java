package com.autoecole.entity;

import com.autoecole.entity.enums.StatutEleve;
import com.autoecole.entity.enums.TypeRole;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "eleves")
@Getter @Setter
@NoArgsConstructor
public class Eleve extends Utilisateur {

    private LocalDate dateInscription;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutEleve statut = StatutEleve.ACTIF;

    private LocalDate dateObtentionPermisB;

    @JsonIgnore
    @OneToMany(mappedBy = "eleve", fetch = FetchType.LAZY)
    private List<Contrat> contrats = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "eleve", fetch = FetchType.LAZY)
    private List<DemandeSeanceConduite> demandesSeance = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "eleve", fetch = FetchType.LAZY)
    private List<Document> documents = new ArrayList<>();

    @Override
    public TypeRole getRole() {
        return TypeRole.ELEVE;
    }

    public Integer getAge() {
        if (getDateNaissance() == null) return null;
        return Period.between(getDateNaissance(), LocalDate.now()).getYears();
    }

    public Contrat getContratActif() {
        return contrats.stream()
                .filter(c -> c.getStatut() != null && c.getStatut().isActif())
                .findFirst()
                .orElse(null);
    }
}
