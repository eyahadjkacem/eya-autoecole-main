package com.autoecole.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "examens_code")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class ExamenCode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDateTime dateDebut;

    private String centreExamen;

    @Column(length = 1000)
    private String commentaires;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "formateur_id")
    private FormateurCode formateur;

    @JsonIgnore
    @OneToMany(mappedBy = "examenCode", fetch = FetchType.LAZY)
    @Builder.Default
    private List<InscriptionExamenCode> inscriptions = new ArrayList<>();
}
