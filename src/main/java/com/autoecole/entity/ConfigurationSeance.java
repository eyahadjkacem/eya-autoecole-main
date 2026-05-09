package com.autoecole.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "configuration_seance")
@EntityListeners(AuditingEntityListener.class)
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class ConfigurationSeance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer dureeSeanceConduite;

    private Integer dureeSeanceCode;


    @Column(precision = 10, scale = 3)
    private BigDecimal tarifExamenCode;

    @Column(precision = 10, scale = 3)
    private BigDecimal tarifExamenCirculation;

    @Column(precision = 10, scale = 3)
    private BigDecimal tarifExamenPark;

    private Integer delaiAnnulationHeures;

    @LastModifiedDate
    private LocalDateTime dateModification;
}
