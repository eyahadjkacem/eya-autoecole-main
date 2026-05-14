package com.autoecole.entity;

import com.autoecole.entity.enums.StatutExamenConduite;
import com.autoecole.entity.enums.TypeExamenConduite;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "examens_conduite")
@Data
@NoArgsConstructor @AllArgsConstructor
@Builder
public class ExamenConduite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate dateExamen;

    @Column(nullable = false)
    private LocalTime heureExamen;

    private String centreExamen;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private StatutExamenConduite statut = StatutExamenConduite.PLANIFIE;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeExamenConduite type;

    @Column(length = 1000)
    private String commentaires;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contrat_id", nullable = false)
    private Contrat contrat;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "moniteur_id")
    private Moniteur moniteur;
}
