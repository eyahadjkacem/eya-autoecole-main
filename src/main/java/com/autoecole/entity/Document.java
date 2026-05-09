package com.autoecole.entity;

import com.autoecole.entity.enums.StatutDocument;
import com.autoecole.entity.enums.TypeDocument;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;

@Entity
@Table(name = "documents")
@EntityListeners(AuditingEntityListener.class)
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeDocument type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutDocument statut;

    private String commentaireRefus;

    private LocalDate dateValidation;

    @Column(nullable = false)
    private String nomDoc;

    @Column(nullable = false)
    private String chemin;

    @Column(nullable = false)
    private Long taille;

    @CreatedDate
    @Column(updatable = false)
    private LocalDate dateUpload;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "eleve_id", nullable = false)
    private Eleve eleve;
}
