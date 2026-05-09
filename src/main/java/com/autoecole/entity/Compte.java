package com.autoecole.entity;

import com.autoecole.entity.enums.TypeRole;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "comptes")
@EntityListeners(AuditingEntityListener.class)
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Compte {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String login;

    @Column(nullable = false)
    private String motDePasse;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime dateCreation;

    private LocalDateTime derniereConnexion;

    @Builder.Default
    private Integer tentativesEchouees = 0;

    @Builder.Default
    private Boolean actif = true;

    @Enumerated(EnumType.STRING)
    private TypeRole roleOverride;

    @Version
    private Long version;
}
