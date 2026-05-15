package com.autoecole.entity;

import com.autoecole.entity.enums.StatutContrat;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "contrats")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Contrat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String numeroContrat;

    @Column(precision = 10, scale = 3)
    private BigDecimal tarifSeanceConduite;

    @Column(precision = 10, scale = 3)
    private BigDecimal tarifSeanceCode;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private StatutContrat statut = StatutContrat.INSCRIT;

    @JsonIgnore
    @Lob
    private byte[] fichierPDF;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "permis_id", nullable = false)
    private Permis permis;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "eleve_id", nullable = false)
    private Eleve eleve;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "moniteur_id")
    private Moniteur moniteur;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "formateur_code_id")
    private FormateurCode formateurCode;

    @JsonIgnore
    @OneToMany(mappedBy = "contrat", fetch = FetchType.LAZY)
    @Builder.Default
    private List<SeanceConduite> seancesConduite = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "contrat", fetch = FetchType.LAZY)
    @Builder.Default
    private List<Paiement> paiements = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "contrat", fetch = FetchType.LAZY)
    @Builder.Default
    private List<InscriptionSeance> inscriptionsSeance = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "contrat", fetch = FetchType.LAZY)
    @Builder.Default
    private List<InscriptionExamenCode> inscriptionsExamenCode = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "contrat", fetch = FetchType.LAZY)
    @Builder.Default
    private List<ExamenConduite> examensConduite = new ArrayList<>();

    @Version
    private Long version;

    @Column(name = "date_obtention_permis_b")
    private LocalDate dateObtentionPermisB;

    @Column(name = "numero_permis_b")
    private String numeroPermisB;

    @Column(name = "solde_initial", precision = 10, scale = 3)
    @Builder.Default
    private BigDecimal soldeInitial = BigDecimal.ZERO;

    @Column(name = "date_debut_contrat")
    private LocalDate dateDebutContrat;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
