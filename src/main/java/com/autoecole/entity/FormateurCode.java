package com.autoecole.entity;

import com.autoecole.entity.enums.TypeRole;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "formateurs_code")
@Getter @Setter
@NoArgsConstructor
public class FormateurCode extends Employe {

    @Column(name = "nb_eleves_par_seance_code")
    private Integer nbElevesParSeanceCode;

    @JsonIgnore
    @OneToMany(mappedBy = "formateur", fetch = FetchType.LAZY)
    private List<SeanceCode> seancesCode = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "formateurCode", fetch = FetchType.LAZY)
    private List<Contrat> contrats = new ArrayList<>();

    @Override
    public TypeRole getRole() {
        return TypeRole.FORMATEUR_CODE;
    }
}
