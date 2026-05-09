package com.autoecole.entity;

import com.autoecole.entity.enums.StatutPresence;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "inscriptions_seance")
@EntityListeners(AuditingEntityListener.class)
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class InscriptionSeance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime dateInscription;

    @Enumerated(EnumType.STRING)
    private StatutPresence statutPresence;

    private LocalDateTime dateMarquage;

    @Column(length = 500)
    private String commentairePresence;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contrat_id", nullable = false)
    private Contrat contrat;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "seance_code_id", nullable = false)
    private SeanceCode seanceCode;
}
