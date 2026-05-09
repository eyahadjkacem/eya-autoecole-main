package com.autoecole.entity;

import com.autoecole.entity.enums.StatutSeance;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "seances_code")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class SeanceCode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDateTime dateDebut;

    private LocalDateTime dateFin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutSeance statut;



    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "formateur_id", nullable = false)
    private FormateurCode formateur;

    @JsonIgnore
    @OneToMany(mappedBy = "seanceCode", fetch = FetchType.LAZY)
    @Builder.Default
    private List<InscriptionSeance> inscriptions = new ArrayList<>();

    private Integer capaciteMax;

    @Version
    private Long version;

    @Transient
    public Integer getNombreInscrits() {
        return inscriptions != null ? inscriptions.size() : 0;
    }
}
