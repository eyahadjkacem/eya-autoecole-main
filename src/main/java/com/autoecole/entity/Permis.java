package com.autoecole.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "permis")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Permis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String code;

    @Column(nullable = false)
    private String libelle;

    private Integer nbHeuresMinConduite;

    private Integer dureeValiditeTheorique;

    private Integer ageMinimum;

    public Boolean verifierEligibilite(Integer age) {
        if (ageMinimum == null || age == null) return true;
        return age >= ageMinimum;
    }
}
