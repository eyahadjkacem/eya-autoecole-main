package com.autoecole.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "representants_legaux")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class RepresentantLegal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String cin;

    @Column(nullable = false)
    private String nom;

    @Column(nullable = false)
    private String prenom;

    private String telephone;

    private String email;

    private String adresse;
}
