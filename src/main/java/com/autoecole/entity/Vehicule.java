package com.autoecole.entity;

import com.autoecole.entity.enums.StatutVehicule;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "vehicules")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Vehicule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String immatriculation;

    @Column(nullable = false)
    private String marque;

    private String modele;

    private LocalDate dateAchat;

    private Integer kilometrage;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "permis_id")
    private Permis permis;

    private LocalDate prochaineVignette;

    private LocalDate prochaineVisite;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private StatutVehicule statut = StatutVehicule.DISPONIBLE;

    private String commentaireStatut;

    @JsonIgnore
    @OneToMany(mappedBy = "vehicule", fetch = FetchType.LAZY)
    @Builder.Default
    private List<AffectationVehicule> affectations = new ArrayList<>();

    @jakarta.persistence.Version
    private Integer version;
}
