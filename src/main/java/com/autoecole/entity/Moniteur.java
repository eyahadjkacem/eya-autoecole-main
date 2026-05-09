package com.autoecole.entity;

import com.autoecole.entity.enums.TypeRole;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "moniteurs")
@Getter @Setter
@NoArgsConstructor
public class Moniteur extends Employe {

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "moniteur_specialites",
        joinColumns = @JoinColumn(name = "moniteur_id"),
        inverseJoinColumns = @JoinColumn(name = "permis_id")
    )
    private List<Permis> specialites = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "moniteur", fetch = FetchType.LAZY)
    private List<Contrat> contrats = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "moniteur", fetch = FetchType.LAZY)
    private List<AffectationVehicule> affectationsVehicules = new ArrayList<>();

    @Override
    public TypeRole getRole() {
        return TypeRole.MONITEUR;
    }
}
