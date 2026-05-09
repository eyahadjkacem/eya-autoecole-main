package com.autoecole.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "auto_ecole")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class AutoEcole {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nomEcole;

    private String adresse;

    private String ville;

    private String email;

    private String telephone;

    @Column(unique = true)
    private String nif;

    @Lob
    private byte[] logo;

    private LocalDate dateCreation;
}
