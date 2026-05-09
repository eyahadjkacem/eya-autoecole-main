package com.autoecole.entity;

import com.autoecole.entity.enums.StatutPresence;
import com.autoecole.entity.enums.StatutSeance;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "seances_conduite")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class SeanceConduite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDateTime dateDebut;

    private LocalDateTime dateFin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutSeance statut;

    @Column(length = 1000)
    private String remarques;

    private String lieuRendezVous;

    @Enumerated(EnumType.STRING)
    private StatutPresence statutPresenceEleve;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contrat_id", nullable = false)
    private Contrat contrat;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicule_id")
    private Vehicule vehicule;

    @Version
    private Long version;
}
