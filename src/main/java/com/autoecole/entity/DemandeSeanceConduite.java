package com.autoecole.entity;

import com.autoecole.entity.enums.StatutDemandeSeance;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "demandes_seance_conduite")
@EntityListeners(AuditingEntityListener.class)
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class DemandeSeanceConduite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime dateDemande;

    @Column(nullable = false)
    private LocalDateTime dateSeanceDemandee;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private StatutDemandeSeance statut = StatutDemandeSeance.EN_ATTENTE;

    @Column(length = 500)
    private String commentaire;

    @Column(length = 500)
    private String lieuRendezVous;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "eleve_id", nullable = false)
    private Eleve eleve;
}
