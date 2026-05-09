package com.autoecole.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.Period;

@Entity
@Table(name = "employes")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public abstract class Employe extends Utilisateur {

    private LocalDate dateEmbauche;

    public Integer calculerAnciennete() {
        if (dateEmbauche == null) return 0;
        return Period.between(dateEmbauche, LocalDate.now()).getYears();
    }
}
