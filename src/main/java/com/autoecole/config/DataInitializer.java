package com.autoecole.config;

import com.autoecole.entity.*;
import com.autoecole.entity.enums.*;
import com.autoecole.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {

        private final PasswordEncoder passwordEncoder;

        @Bean
        CommandLineRunner initData(
                        PermisRepository permisRepo,
                        MoniteurRepository moniteurRepo,
                        FormateurCodeRepository formateurRepo,
                        SecretaireRepository secretaireRepo,
                        EleveRepository eleveRepo,
                        ContratRepository contratRepo,
                        VehiculeRepository vehiculeRepo,
                        AffectationVehiculeRepository affectationRepo,
                        PaiementRepository paiementRepo,
                        ConfigurationSeanceRepository configRepo,
                        SeanceConduiteRepository seanceConduiteRepo,
                        SeanceCodeRepository seanceCodeRepo,
                        InscriptionSeanceRepository inscriptionRepo,
                        ExamenCodeRepository examenCodeRepo,
                        ExamenConduiteRepository examenConduiteRepo,
                        InscriptionExamenCodeRepository inscExamenCodeRepo) {
                return args -> {
                        if (permisRepo.count() > 0)
                                return; // Already seeded

                        // === Configuration ===
                        ConfigurationSeance config = ConfigurationSeance.builder()
                                        .dureeSeanceConduite(60)
                                        .dureeSeanceCode(120)

                                        .tarifExamenCode(new BigDecimal("75.000"))
                                        .tarifExamenCirculation(new BigDecimal("100.000"))
                                        .tarifExamenPark(new BigDecimal("100.000"))
                                        .delaiAnnulationHeures(24)
                                        .build();
                        configRepo.save(config);

                        // === Permis Tunisiens ===
                        Permis permisA1 = Permis.builder().code("A1").libelle("Permis A1 - Moto Légère")
                                        .nbHeuresMinConduite(10).ageMinimum(16).dureeValiditeTheorique(36).build();
                        Permis permisA = Permis.builder().code("A").libelle("Permis A - Moto").nbHeuresMinConduite(15)
                                        .ageMinimum(18).dureeValiditeTheorique(36).build();
                        Permis permisB = Permis.builder().code("B").libelle("Permis B - Voiture")
                                        .nbHeuresMinConduite(20).ageMinimum(18).dureeValiditeTheorique(36).build();
                        Permis permisBE = Permis.builder().code("B+E").libelle("Permis B+E - Voiture avec remorque")
                                        .nbHeuresMinConduite(10).ageMinimum(20).dureeValiditeTheorique(36).build();
                        Permis permisC = Permis.builder().code("C").libelle("Permis C - Poids Lourd")
                                        .nbHeuresMinConduite(15).ageMinimum(21).dureeValiditeTheorique(36).build();
                        Permis permisCE = Permis.builder().code("C+E").libelle("Permis C+E - Poids Lourd avec remorque")
                                        .nbHeuresMinConduite(15).ageMinimum(21).dureeValiditeTheorique(36).build();
                        Permis permisD1 = Permis.builder().code("D1").libelle("Permis D1 - Taxi/Louage")
                                        .nbHeuresMinConduite(15).ageMinimum(20).dureeValiditeTheorique(36).build();
                        Permis permisD = Permis.builder().code("D").libelle("Permis D - Transport en commun")
                                        .nbHeuresMinConduite(20).ageMinimum(21).dureeValiditeTheorique(36).build();
                        Permis permisDE = Permis.builder().code("D+E").libelle("Permis D+E - Transport commun articulé")
                                        .nbHeuresMinConduite(15).ageMinimum(21).dureeValiditeTheorique(36).build();
                        Permis permisH = Permis.builder().code("H").libelle("Permis H - Tracteur/Engin agricole")
                                        .nbHeuresMinConduite(10).ageMinimum(18).dureeValiditeTheorique(36).build();

                        permisRepo.saveAll(List.of(permisA1, permisA, permisB, permisBE, permisC, permisCE, permisD1,
                                        permisD, permisDE, permisH));

                        // === Admin (special user — stored as Secretaire with ADMIN-like access) ===
                        // For simplicity, admin is a Secretaire with login "admin"
                        Secretaire admin = new Secretaire();
                        admin.setCin("00000000");
                        admin.setNom("Système");
                        admin.setPrenom("Admin");
                        admin.setEmail("admin@autoecole-intelligente.tn");
                        admin.setTelephone("+216 71 000 000");
                        admin.setDateEmbauche(LocalDate.of(2020, 1, 1));
                        admin.setCompte(Compte.builder()
                                        .login("admin")
                                        .motDePasse(passwordEncoder.encode("admin123"))
                                        .actif(true).tentativesEchouees(0)
                                        .roleOverride(TypeRole.ADMIN).build());
                        secretaireRepo.save(admin);

                        // === Moniteurs ===
                        Moniteur m1 = new Moniteur();
                        m1.setCin("11111111");
                        m1.setNom("Jebali");
                        m1.setPrenom("Karim");
                        m1.setEmail("karim.jebali@autoecole.tn");
                        m1.setTelephone("+216 98 111 222");
                        m1.setDateNaissance(LocalDate.of(1985, 5, 15));
                        m1.setDateEmbauche(LocalDate.of(2021, 3, 1));
                        m1.setSpecialites(List.of(permisB));
                        m1.setCompte(Compte.builder()
                                        .login("karim")
                                        .motDePasse(passwordEncoder.encode("karim123"))
                                        .actif(true).tentativesEchouees(0).build());
                        moniteurRepo.save(m1);

                        Moniteur m2 = new Moniteur();
                        m2.setCin("22222222");
                        m2.setNom("Sassi");
                        m2.setPrenom("Nadia");
                        m2.setEmail("nadia.sassi@autoecole.tn");
                        m2.setTelephone("+216 98 222 333");
                        m2.setDateNaissance(LocalDate.of(1990, 8, 20));
                        m2.setDateEmbauche(LocalDate.of(2022, 6, 15));
                        m2.setSpecialites(List.of(permisB, permisA));
                        m2.setCompte(Compte.builder()
                                        .login("nadia")
                                        .motDePasse(passwordEncoder.encode("nadia123"))
                                        .actif(true).tentativesEchouees(0).build());
                        moniteurRepo.save(m2);

                        // === Formateur Code ===
                        FormateurCode f1 = new FormateurCode();
                        f1.setCin("33333333");
                        f1.setNom("Khelifi");
                        f1.setPrenom("Ahmed");
                        f1.setEmail("ahmed.khelifi@autoecole.tn");
                        f1.setTelephone("+216 98 333 444");
                        f1.setDateNaissance(LocalDate.of(1988, 3, 10));
                        f1.setDateEmbauche(LocalDate.of(2021, 9, 1));
                        f1.setCompte(Compte.builder()
                                        .login("ahmed")
                                        .motDePasse(passwordEncoder.encode("ahmed123"))
                                        .actif(true).tentativesEchouees(0).build());
                        formateurRepo.save(f1);

                        // === Secrétaire ===
                        Secretaire sec = new Secretaire();
                        sec.setCin("44444444");
                        sec.setNom("Karoui");
                        sec.setPrenom("Fatma");
                        sec.setEmail("fatma.karoui@autoecole.tn");
                        sec.setTelephone("+216 98 444 555");
                        sec.setDateNaissance(LocalDate.of(1992, 11, 5));
                        sec.setDateEmbauche(LocalDate.of(2023, 1, 10));
                        sec.setCompte(Compte.builder()
                                        .login("fatma")
                                        .motDePasse(passwordEncoder.encode("fatma123"))
                                        .actif(true).tentativesEchouees(0).build());
                        secretaireRepo.save(sec);

                        // === Véhicules ===
                        Vehicule v1 = Vehicule.builder()
                                        .immatriculation("123 TUN 456").marque("Renault").modele("Clio")
                                        .dateAchat(LocalDate.of(2020, 6, 1)).kilometrage(45000)
                                        .statut(StatutVehicule.EN_UTILISATION)
                                        .prochaineVignette(LocalDate.of(2026, 6, 20))
                                        .prochaineVisite(LocalDate.of(2026, 3, 15))
                                        .build();
                        Vehicule v2 = Vehicule.builder()
                                        .immatriculation("789 TUN 012").marque("Peugeot").modele("208")
                                        .dateAchat(LocalDate.of(2021, 3, 15)).kilometrage(32000)
                                        .statut(StatutVehicule.EN_UTILISATION)
                                        .prochaineVignette(LocalDate.of(2026, 7, 15))
                                        .prochaineVisite(LocalDate.of(2026, 4, 10))
                                        .build();
                        Vehicule v3 = Vehicule.builder()
                                        .immatriculation("345 TUN 678").marque("Volkswagen").modele("Golf")
                                        .dateAchat(LocalDate.of(2019, 9, 20)).kilometrage(58000)
                                        .statut(StatutVehicule.HORS_SERVICE)
                                        .prochaineVignette(LocalDate.of(2026, 5, 10))
                                        .prochaineVisite(LocalDate.of(2026, 2, 20))
                                        .build();
                        vehiculeRepo.saveAll(List.of(v1, v2, v3));

                        // === Affectations Véhicule ===
                        affectationRepo.saveAll(List.of(
                                        AffectationVehicule.builder().vehicule(v1).moniteur(m1)
                                                        .dateAffectation(LocalDate.of(2024, 1, 1)).build(),
                                        AffectationVehicule.builder().vehicule(v2).moniteur(m2)
                                                        .dateAffectation(LocalDate.of(2024, 1, 1)).build()));

                        // === Élèves ===
                        Eleve e1 = new Eleve();
                        e1.setCin("55555555");
                        e1.setNom("Ben Ali");
                        e1.setPrenom("Amira");
                        e1.setEmail("amira.benali@email.com");
                        e1.setTelephone("+216 20 123 456");
                        e1.setDateNaissance(LocalDate.of(2000, 4, 12));
                        e1.setDateInscription(LocalDate.of(2026, 1, 15));
                        e1.setStatut(StatutEleve.ACTIF);
                        e1.setCompte(Compte.builder().login("amira").motDePasse(passwordEncoder.encode("amira123"))
                                        .actif(true).tentativesEchouees(0).build());
                        eleveRepo.save(e1);

                        Eleve e2 = new Eleve();
                        e2.setCin("66666666");
                        e2.setNom("Trabelsi");
                        e2.setPrenom("Mohamed");
                        e2.setEmail("mohamed.trabelsi@email.com");
                        e2.setTelephone("+216 22 234 567");
                        e2.setDateNaissance(LocalDate.of(1999, 7, 25));
                        e2.setDateInscription(LocalDate.of(2026, 1, 10));
                        e2.setStatut(StatutEleve.ACTIF);
                        e2.setCompte(Compte.builder().login("mohamed").motDePasse(passwordEncoder.encode("mohamed123"))
                                        .actif(true).tentativesEchouees(0).build());
                        eleveRepo.save(e2);

                        Eleve e3 = new Eleve();
                        e3.setCin("77777777");
                        e3.setNom("Mansour");
                        e3.setPrenom("Salma");
                        e3.setEmail("salma.mansour@email.com");
                        e3.setTelephone("+216 25 345 678");
                        e3.setDateNaissance(LocalDate.of(2001, 2, 8));
                        e3.setDateInscription(LocalDate.of(2025, 12, 20));
                        e3.setStatut(StatutEleve.ACTIF);
                        e3.setCompte(Compte.builder().login("salma").motDePasse(passwordEncoder.encode("salma123"))
                                        .actif(true).tentativesEchouees(0).build());
                        eleveRepo.save(e3);

                        Eleve e4 = new Eleve();
                        e4.setCin("88888888");
                        e4.setNom("Hamdi");
                        e4.setPrenom("Yassine");
                        e4.setEmail("yassine.hamdi@email.com");
                        e4.setTelephone("+216 28 456 789");
                        e4.setDateNaissance(LocalDate.of(1998, 10, 30));
                        e4.setDateInscription(LocalDate.of(2025, 11, 15));
                        e4.setStatut(StatutEleve.ARCHIVE);
                        e4.setDateObtentionPermisB(LocalDate.of(2023, 5, 10)); // Déjà obtenu
                        e4.setCompte(Compte.builder().login("yassine").motDePasse(passwordEncoder.encode("yassine123"))
                                        .actif(true).tentativesEchouees(0).build());
                        eleveRepo.save(e4);

                        // --- Nouveaux Élèves (Groupe 1 : Examen Code le 25/06/2026) ---
                        Eleve e5 = new Eleve();
                        e5.setCin("10000001");
                        e5.setNom("Ben Ahmed");
                        e5.setPrenom("Youssef");
                        e5.setEmail("youssef@email.com");
                        e5.setTelephone("+216 50 111 111");
                        e5.setDateNaissance(LocalDate.of(2002, 1, 1));
                        e5.setDateInscription(LocalDate.of(2026, 5, 1));
                        e5.setStatut(StatutEleve.ACTIF);
                        e5.setCompte(Compte.builder().login("youssef").motDePasse(passwordEncoder.encode("youssef123"))
                                        .actif(true).tentativesEchouees(0).build());
                        eleveRepo.save(e5);

                        Eleve e6 = new Eleve();
                        e6.setCin("10000002");
                        e6.setNom("Saidi");
                        e6.setPrenom("Fatima");
                        e6.setEmail("fatima@email.com");
                        e6.setTelephone("+216 50 222 222");
                        e6.setDateNaissance(LocalDate.of(2003, 2, 2));
                        e6.setDateInscription(LocalDate.of(2026, 5, 2));
                        e6.setStatut(StatutEleve.ACTIF);
                        e6.setCompte(Compte.builder().login("fatima").motDePasse(passwordEncoder.encode("fatima123"))
                                        .actif(true).tentativesEchouees(0).build());
                        eleveRepo.save(e6);

                        Eleve e7 = new Eleve();
                        e7.setCin("10000003");
                        e7.setNom("Mahmoud");
                        e7.setPrenom("Omar");
                        e7.setEmail("omar@email.com");
                        e7.setTelephone("+216 50 333 333");
                        e7.setDateNaissance(LocalDate.of(2001, 3, 3));
                        e7.setDateInscription(LocalDate.of(2026, 5, 3));
                        e7.setStatut(StatutEleve.ACTIF);
                        e7.setCompte(Compte.builder().login("omar").motDePasse(passwordEncoder.encode("omar123"))
                                        .actif(true).tentativesEchouees(0).build());
                        eleveRepo.save(e7);

                        // --- Nouveaux Élèves (Groupe 2 : Code Réussi, en Conduite) ---
                        Eleve e8 = new Eleve();
                        e8.setCin("10000004");
                        e8.setNom("Kallel");
                        e8.setPrenom("Ali");
                        e8.setEmail("ali@email.com");
                        e8.setTelephone("+216 50 444 444");
                        e8.setDateNaissance(LocalDate.of(2000, 4, 4));
                        e8.setDateInscription(LocalDate.of(2026, 3, 1));
                        e8.setStatut(StatutEleve.ACTIF);
                        e8.setCompte(Compte.builder().login("ali").motDePasse(passwordEncoder.encode("ali123"))
                                        .actif(true).tentativesEchouees(0).build());
                        eleveRepo.save(e8);

                        Eleve e9 = new Eleve();
                        e9.setCin("10000005");
                        e9.setNom("Zouari");
                        e9.setPrenom("Sara");
                        e9.setEmail("sara@email.com");
                        e9.setTelephone("+216 50 555 555");
                        e9.setDateNaissance(LocalDate.of(1999, 5, 5));
                        e9.setDateInscription(LocalDate.of(2026, 3, 2));
                        e9.setStatut(StatutEleve.ACTIF);
                        e9.setCompte(Compte.builder().login("sara").motDePasse(passwordEncoder.encode("sara123"))
                                        .actif(true).tentativesEchouees(0).build());
                        eleveRepo.save(e9);

                        // === Contrats (tarifs par séance, total calculé dynamiquement) ===
                        Contrat c1 = Contrat.builder()
                                        .numeroContrat("C-2026-001").eleve(e1).moniteur(m1).permis(permisB)
                                        .tarifSeanceConduite(new BigDecimal("50.000"))
                                        .tarifSeanceCode(new BigDecimal("30.000"))
                                        .statut(StatutContrat.EN_FORMATION).formateurCode(f1).build();
                        Contrat c2 = Contrat.builder()
                                        .numeroContrat("C-2026-002").eleve(e2).moniteur(m1).permis(permisB)
                                        .tarifSeanceConduite(new BigDecimal("50.000"))
                                        .tarifSeanceCode(new BigDecimal("30.000"))
                                        .statut(StatutContrat.CODE_REUSSI).formateurCode(f1).build();
                        Contrat c3 = Contrat.builder()
                                        .numeroContrat("C-2026-003").eleve(e3).moniteur(m2).permis(permisB)
                                        .tarifSeanceConduite(new BigDecimal("55.000"))
                                        .tarifSeanceCode(new BigDecimal("30.000"))
                                        .statut(StatutContrat.EN_FORMATION).formateurCode(f1).build();
                        Contrat c4 = Contrat.builder()
                                        .numeroContrat("C-2025-004").eleve(e4).moniteur(m2).permis(permisB)
                                        .tarifSeanceConduite(new BigDecimal("50.000"))
                                        .tarifSeanceCode(new BigDecimal("30.000"))
                                        .statut(StatutContrat.PERMIS_OBTENU).formateurCode(f1).build();

                        // Contrats Groupe 1 (EN_FORMATION, Moniteur Karim m1, Formateur Ahmed f1)
                        Contrat c5 = Contrat.builder().numeroContrat("C-2026-005").eleve(e5).moniteur(m1)
                                        .permis(permisB).tarifSeanceConduite(new BigDecimal("50.000"))
                                        .tarifSeanceCode(new BigDecimal("30.000")).statut(StatutContrat.EN_FORMATION)
                                        .formateurCode(f1).build();
                        Contrat c6 = Contrat.builder().numeroContrat("C-2026-006").eleve(e6).moniteur(m1)
                                        .permis(permisB).tarifSeanceConduite(new BigDecimal("50.000"))
                                        .tarifSeanceCode(new BigDecimal("30.000")).statut(StatutContrat.EN_FORMATION)
                                        .formateurCode(f1).build();
                        Contrat c7 = Contrat.builder().numeroContrat("C-2026-007").eleve(e7).moniteur(m1)
                                        .permis(permisB).tarifSeanceConduite(new BigDecimal("50.000"))
                                        .tarifSeanceCode(new BigDecimal("30.000")).statut(StatutContrat.EN_FORMATION)
                                        .formateurCode(f1).build();

                        // Contrats Groupe 2 (CODE_REUSSI, Moniteur Karim m1, Formateur Ahmed f1)
                        Contrat c8 = Contrat.builder().numeroContrat("C-2026-008").eleve(e8).moniteur(m1)
                                        .permis(permisB).tarifSeanceConduite(new BigDecimal("50.000"))
                                        .tarifSeanceCode(new BigDecimal("30.000")).statut(StatutContrat.CODE_REUSSI)
                                        .formateurCode(f1).build();
                        Contrat c9 = Contrat.builder().numeroContrat("C-2026-009").eleve(e9).moniteur(m1)
                                        .permis(permisB).tarifSeanceConduite(new BigDecimal("50.000"))
                                        .tarifSeanceCode(new BigDecimal("30.000")).statut(StatutContrat.CODE_REUSSI)
                                        .formateurCode(f1).build();

                        contratRepo.saveAll(List.of(c1, c2, c3, c4, c5, c6, c7, c8, c9));

                        // === Paiements ===
                        paiementRepo.saveAll(List.of(
                                        Paiement.builder().montant(new BigDecimal("500.000"))
                                                        .datePaiement(LocalDate.of(2026, 1, 15))
                                                        .modePaiement(ModePaiement.ESPECES)
                                                        .statut(StatutPaiement.VALIDE)
                                                        .numeroRecu("R-2026-001").eleve(e1).contrat(c1).build(),
                                        Paiement.builder().montant(new BigDecimal("300.000"))
                                                        .datePaiement(LocalDate.of(2026, 1, 30))
                                                        .modePaiement(ModePaiement.ESPECES)
                                                        .statut(StatutPaiement.VALIDE)
                                                        .numeroRecu("R-2026-002").eleve(e1).contrat(c1).build(),
                                        Paiement.builder().montant(new BigDecimal("1500.000"))
                                                        .datePaiement(LocalDate.of(2026, 1, 10))
                                                        .modePaiement(ModePaiement.VIREMENT)
                                                        .statut(StatutPaiement.VALIDE)
                                                        .numeroRecu("R-2026-003").eleve(e2).contrat(c2).build(),
                                        Paiement.builder().montant(new BigDecimal("500.000"))
                                                        .datePaiement(LocalDate.of(2025, 12, 20))
                                                        .modePaiement(ModePaiement.ESPECES)
                                                        .statut(StatutPaiement.VALIDE)
                                                        .numeroRecu("R-2025-004").eleve(e3).contrat(c3).build(),
                                        Paiement.builder().montant(new BigDecimal("1500.000"))
                                                        .datePaiement(LocalDate.of(2025, 11, 15))
                                                        .modePaiement(ModePaiement.VIREMENT)
                                                        .statut(StatutPaiement.VALIDE)
                                                        .numeroRecu("R-2025-005").eleve(e4).contrat(c4).build()));

                        // === Séances Conduite (past — Feb 2026) ===
                        seanceConduiteRepo.saveAll(List.of(
                                        SeanceConduite.builder().dateDebut(LocalDateTime.of(2026, 2, 24, 11, 15))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .remarques("Très bonne maîtrise du volant")
                                                        .contrat(c1).build(),
                                        SeanceConduite.builder().dateDebut(LocalDateTime.of(2026, 2, 25, 14, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .remarques("Bonne progression sur le stationnement")
                                                        .contrat(c3).build()));

                        // === Séances Conduite (current week — Apr 26-May 2, 2026) ===
                        seanceConduiteRepo.saveAll(List.of(

                                        // ========== DIMANCHE 26 AVRIL 2026 ==========
                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 26, 8, 0))
                                                        .dateFin(LocalDateTime.of(2026, 4, 26, 9, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .contrat(c1)
                                                        .lieuRendezVous("Centre ville - Avenue Habib Bourguiba")
                                                        .remarques("Démarrage en côte et intersection prioritaire")
                                                        .build(),

                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 26, 9, 30))
                                                        .dateFin(LocalDateTime.of(2026, 4, 26, 10, 30))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .contrat(c2)
                                                        .lieuRendezVous("Ariana - Zone industrielle")
                                                        .remarques("Stationnement en créneau et marche arrière")
                                                        .build(),

                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 26, 11, 0))
                                                        .dateFin(LocalDateTime.of(2026, 4, 26, 12, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.ABSENT)
                                                        .contrat(c3)
                                                        .lieuRendezVous("Lac de Tunis - Circuit touristique")
                                                        .remarques("Conduite sur voie rapide - Élève arrivé 10min en retard")
                                                        .build(),

                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 26, 14, 0))
                                                        .dateFin(LocalDateTime.of(2026, 4, 26, 15, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .contrat(c1)
                                                        .lieuRendezVous("Menzah 6 - Rond-points")
                                                        .remarques("Priorités rond-point et gestion des angles morts")
                                                        .build(),

                                        // ========== LUNDI 27 AVRIL 2026 ==========
                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 27, 8, 0))
                                                        .dateFin(LocalDateTime.of(2026, 4, 27, 9, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.ABSENT)
                                                        .contrat(c3)
                                                        .lieuRendezVous("La Marsa - Corniche")
                                                        .remarques("Élève absent sans prévenir - Séance facturée")
                                                        .build(),

                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 27, 9, 30))
                                                        .dateFin(LocalDateTime.of(2026, 4, 27, 10, 30))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .contrat(c2)
                                                        .lieuRendezVous("Bardo - Centre historique")
                                                        .remarques("Circulation en zone urbaine dense")
                                                        .build(),

                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 27, 11, 0))
                                                        .dateFin(LocalDateTime.of(2026, 4, 27, 12, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .contrat(c1)
                                                        .lieuRendezVous("Route de Bizerte - Autoroute")
                                                        .remarques("Conduite à 90km/h - Dépassement et changement de voie")
                                                        .build(),

                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 27, 14, 0))
                                                        .dateFin(LocalDateTime.of(2026, 4, 27, 15, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .contrat(c4)
                                                        .lieuRendezVous("Parking Carrefour - Créneau")
                                                        .remarques("Entraînement stationnement créneau et épique")
                                                        .build(),

                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 27, 15, 30))
                                                        .dateFin(LocalDateTime.of(2026, 4, 27, 16, 30))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .contrat(c2)
                                                        .lieuRendezVous("Aéroport Tunis-Carthage")
                                                        .remarques("Conduite de nuit anticipée - Gestion des feux")
                                                        .build(),

                                        // ========== MARDI 28 AVRIL 2026 ==========
                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 28, 8, 30))
                                                        .dateFin(LocalDateTime.of(2026, 4, 28, 9, 30))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .contrat(c1)
                                                        .lieuRendezVous("Cité Olympique - Rond-points multiples")
                                                        .remarques("Enchaînement de 5 rond-points - Très bonne progression")
                                                        .build(),

                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 28, 10, 0))
                                                        .dateFin(LocalDateTime.of(2026, 4, 28, 11, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .contrat(c3)
                                                        .lieuRendezVous("Berges du Lac - Nouvelle route")
                                                        .remarques("Gestion des priorités feux tricolores")
                                                        .build(),

                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 28, 14, 0))
                                                        .dateFin(LocalDateTime.of(2026, 4, 28, 15, 0))
                                                        .statut(StatutSeance.ANNULEE)
                                                        .statutPresenceEleve(StatutPresence.ABSENT)
                                                        .contrat(c2)
                                                        .lieuRendezVous("ANNULÉ - Pluie")
                                                        .remarques("Séance annulée pour conditions météo - Reportée au 03/05")
                                                        .build(),

                                        // ========== MERCREDI 29 AVRIL 2026 ==========
                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 29, 8, 0))
                                                        .dateFin(LocalDateTime.of(2026, 4, 29, 9, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .contrat(c1)
                                                        .lieuRendezVous("Menzah 6 - Quartier résidentiel")
                                                        .remarques("Créneaux, épique et rangement en bataille")
                                                        .build(),

                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 29, 9, 30))
                                                        .dateFin(LocalDateTime.of(2026, 4, 29, 10, 30))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .contrat(c3)
                                                        .lieuRendezVous("Nasr City - Zone piétonne")
                                                        .remarques("Respect passages piétons et limitations")
                                                        .build(),

                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 29, 14, 0))
                                                        .dateFin(LocalDateTime.of(2026, 4, 29, 15, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.ABSENT)
                                                        .contrat(c4)
                                                        .lieuRendezVous("Zone industrielle Megrine")
                                                        .remarques("Élève retard 15min - Séance raccourcie")
                                                        .build(),

                                        // ========== JEUDI 30 AVRIL 2026 ==========
                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 30, 9, 0))
                                                        .dateFin(LocalDateTime.of(2026, 4, 30, 10, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .contrat(c2)
                                                        .lieuRendezVous("La Soukra - Voies rapides")
                                                        .remarques("Préparation examen conduit - Points critiques")
                                                        .build(),

                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 4, 30, 11, 0))
                                                        .dateFin(LocalDateTime.of(2026, 4, 30, 12, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .contrat(c1)
                                                        .lieuRendezVous("Beb Saadoun - Centre ville")
                                                        .remarques("Circulation dense - Patience et anticipation")
                                                        .build(),

                                        // ========== VENDREDI 1 MAI 2026 ==========
                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 5, 1, 9, 0))
                                                        .dateFin(LocalDateTime.of(2026, 5, 1, 10, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .contrat(c3)
                                                        .lieuRendezVous("Gammarth - Route côtière")
                                                        .remarques("Conduite touristique - Jour férié peu de circulation")
                                                        .build(),

                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 5, 1, 10, 30))
                                                        .dateFin(LocalDateTime.of(2026, 5, 1, 11, 30))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .contrat(c2)
                                                        .lieuRendezVous("Parc Mohamed V")
                                                        .remarques("Séance en attente de confirmation élève")
                                                        .build(),

                                        // ========== SAMEDI 2 MAI 2026 ==========
                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 5, 2, 8, 0))
                                                        .dateFin(LocalDateTime.of(2026, 5, 2, 9, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .contrat(c1)
                                                        .lieuRendezVous("Retour examen - Itinéraire type")
                                                        .remarques("Simulation complète examen conduite")
                                                        .build(),

                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 5, 2, 10, 0))
                                                        .dateFin(LocalDateTime.of(2026, 5, 2, 11, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .statutPresenceEleve(StatutPresence.PRESENT)
                                                        .contrat(c3)
                                                        .lieuRendezVous("Dernière séance pré-examen")
                                                        .remarques("Évaluation finale - Prêt pour examen")
                                                        .build(),

                                        // ========== SÉANCES DE CETTE SEMAINE POUR KARIM AVEC ALI ET SARA ==========
                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 6, 2, 10, 0))
                                                        .dateFin(LocalDateTime.of(2026, 6, 2, 11, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .contrat(c8) // Ali
                                                        .lieuRendezVous("Auto-école")
                                                        .remarques("Première séance de conduite pour Ali")
                                                        .build(),

                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 6, 2, 14, 0))
                                                        .dateFin(LocalDateTime.of(2026, 6, 2, 15, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .contrat(c9) // Sara
                                                        .lieuRendezVous("Auto-école")
                                                        .remarques("Première séance de conduite pour Sara")
                                                        .build(),

                                        SeanceConduite.builder()
                                                        .dateDebut(LocalDateTime.of(2026, 6, 4, 10, 0))
                                                        .dateFin(LocalDateTime.of(2026, 6, 4, 11, 0))
                                                        .statut(StatutSeance.PLANIFIEE)
                                                        .contrat(c8) // Ali
                                                        .lieuRendezVous("Centre ville")
                                                        .remarques("Circulation en ville")
                                                        .build()));

                        // === Séances Code ===
                        SeanceCode sc1 = SeanceCode.builder()
                                        .dateDebut(LocalDateTime.of(2026, 4, 26, 14, 0))
                                        .dateFin(LocalDateTime.of(2026, 4, 26, 16, 0))
                                        .statut(StatutSeance.PLANIFIEE)
                                        .formateur(f1)
                                        .build();

                        SeanceCode sc2 = SeanceCode.builder()
                                        .dateDebut(LocalDateTime.of(2026, 4, 27, 16, 0))
                                        .dateFin(LocalDateTime.of(2026, 4, 27, 18, 0))
                                        .statut(StatutSeance.PLANIFIEE)
                                        .formateur(f1)
                                        .build();

                        SeanceCode sc3 = SeanceCode.builder()
                                        .dateDebut(LocalDateTime.of(2026, 4, 28, 14, 0))
                                        .dateFin(LocalDateTime.of(2026, 4, 28, 16, 0))
                                        .statut(StatutSeance.PLANIFIEE)
                                        .formateur(f1)
                                        .build();

                        SeanceCode sc4 = SeanceCode.builder()
                                        .dateDebut(LocalDateTime.of(2026, 4, 29, 16, 0))
                                        .dateFin(LocalDateTime.of(2026, 4, 29, 18, 0))
                                        .statut(StatutSeance.PLANIFIEE)
                                        .formateur(f1)
                                        .build();

                        SeanceCode sc5 = SeanceCode.builder()
                                        .dateDebut(LocalDateTime.of(2026, 4, 30, 14, 0))
                                        .dateFin(LocalDateTime.of(2026, 4, 30, 16, 0))
                                        .statut(StatutSeance.PLANIFIEE)
                                        .formateur(f1)
                                        .build();

                        SeanceCode sc6 = SeanceCode.builder()
                                        .dateDebut(LocalDateTime.of(2026, 5, 1, 14, 0))
                                        .dateFin(LocalDateTime.of(2026, 5, 1, 16, 0))
                                        .statut(StatutSeance.PLANIFIEE)
                                        .formateur(f1)
                                        .build();

                        SeanceCode sc7 = SeanceCode.builder()
                                        .dateDebut(LocalDateTime.of(2026, 5, 2, 9, 0))
                                        .dateFin(LocalDateTime.of(2026, 5, 2, 12, 0))
                                        .statut(StatutSeance.PLANIFIEE)
                                        .formateur(f1)
                                        .build();

                        // Séance code dans le passé en commun (24/06/2026) pour Groupe 1 et Groupe 2
                        SeanceCode scCommun = SeanceCode.builder()
                                        .dateDebut(LocalDateTime.of(2026, 5, 30, 14, 0))
                                        .dateFin(LocalDateTime.of(2026, 5, 30, 16, 0))
                                        .statut(StatutSeance.TERMINEE)
                                        .formateur(f1)
                                        .capaciteMax(10)
                                        .build();

                        // Séances code pour Formateur Ahmed CETTE SEMAINE avec capacité = 3 et sans
                        // inscriptions
                        SeanceCode scSemaine1 = SeanceCode.builder()
                                        .dateDebut(LocalDateTime.of(2026, 6, 3, 14, 0))
                                        .dateFin(LocalDateTime.of(2026, 6, 3, 16, 0))
                                        .statut(StatutSeance.PLANIFIEE)
                                        .formateur(f1)
                                        .capaciteMax(3)
                                        .build();

                        SeanceCode scSemaine2 = SeanceCode.builder()
                                        .dateDebut(LocalDateTime.of(2026, 6, 5, 10, 0))
                                        .dateFin(LocalDateTime.of(2026, 6, 5, 12, 0))
                                        .statut(StatutSeance.PLANIFIEE)
                                        .formateur(f1)
                                        .capaciteMax(3)
                                        .build();

                        seanceCodeRepo.saveAll(
                                        List.of(sc1, sc2, sc3, sc4, sc5, sc6, sc7, scCommun, scSemaine1, scSemaine2));

                        // === Inscriptions Séances Code ===
                        inscriptionRepo.saveAll(List.of(
                                        InscriptionSeance.builder().contrat(c1).seanceCode(sc1)
                                                        .statutPresence(StatutPresence.ABSENT).build(),
                                        InscriptionSeance.builder().contrat(c2).seanceCode(sc1)
                                                        .statutPresence(StatutPresence.PRESENT).build(),
                                        InscriptionSeance.builder().contrat(c3).seanceCode(sc1)
                                                        .statutPresence(StatutPresence.PRESENT).build(),

                                        InscriptionSeance.builder().contrat(c1).seanceCode(sc2)
                                                        .statutPresence(StatutPresence.PRESENT).build(),
                                        InscriptionSeance.builder().contrat(c2).seanceCode(sc2)
                                                        .statutPresence(StatutPresence.PRESENT).build(),

                                        InscriptionSeance.builder().contrat(c2).seanceCode(sc3)
                                                        .statutPresence(StatutPresence.PRESENT).build(),
                                        InscriptionSeance.builder().contrat(c3).seanceCode(sc3)
                                                        .statutPresence(StatutPresence.PRESENT).build(),
                                        InscriptionSeance.builder().contrat(c4).seanceCode(sc3)
                                                        .statutPresence(StatutPresence.ABSENT).build(),

                                        InscriptionSeance.builder().contrat(c1).seanceCode(sc4)
                                                        .statutPresence(StatutPresence.PRESENT).build(),
                                        InscriptionSeance.builder().contrat(c2).seanceCode(sc4)
                                                        .statutPresence(StatutPresence.PRESENT).build(),

                                        InscriptionSeance.builder().contrat(c2).seanceCode(sc5)
                                                        .statutPresence(StatutPresence.PRESENT).build(),
                                        InscriptionSeance.builder().contrat(c3).seanceCode(sc5)
                                                        .statutPresence(StatutPresence.PRESENT).build(),

                                        InscriptionSeance.builder().contrat(c1).seanceCode(sc7)
                                                        .statutPresence(StatutPresence.PRESENT).build(),
                                        InscriptionSeance.builder().contrat(c2).seanceCode(sc7)
                                                        .statutPresence(StatutPresence.PRESENT).build(),
                                        InscriptionSeance.builder().contrat(c3).seanceCode(sc7)
                                                        .statutPresence(StatutPresence.PRESENT).build(),

                                        // Inscriptions à la séance commune du passé (30/05/2026)
                                        InscriptionSeance.builder().contrat(c5).seanceCode(scCommun)
                                                        .statutPresence(StatutPresence.EN_ATTENTE).build(),
                                        InscriptionSeance.builder().contrat(c6).seanceCode(scCommun)
                                                        .statutPresence(StatutPresence.EN_ATTENTE).build(),
                                        InscriptionSeance.builder().contrat(c7).seanceCode(scCommun)
                                                        .statutPresence(StatutPresence.EN_ATTENTE).build(),
                                        InscriptionSeance.builder().contrat(c8).seanceCode(scCommun)
                                                        .statutPresence(StatutPresence.EN_ATTENTE).build(),
                                        InscriptionSeance.builder().contrat(c9).seanceCode(scCommun)
                                                        .statutPresence(StatutPresence.EN_ATTENTE).build()));

                        // === Examens Code ===
                        ExamenCode exCode1 = ExamenCode.builder()
                                        .dateDebut(LocalDateTime.of(2026, 4, 29, 9, 0))
                                        .centreExamen("Centre ATTT Tunis - Avenue Habib Bourguiba")
                                        .commentaires("Examen théorique - Session du matin. Salle 1")
                                        .formateur(f1)
                                        .build();

                        ExamenCode exCode2 = ExamenCode.builder()
                                        .dateDebut(LocalDateTime.of(2026, 5, 2, 9, 0))
                                        .centreExamen("Centre ATTT Ariana - Route de la Marsa")
                                        .commentaires("Examen théorique - Session spéciale samedi. Salle B")
                                        .formateur(f1)
                                        .build();

                        // Examen Code pour le 25/06/2026 (Groupe 1)
                        ExamenCode exCode3 = ExamenCode.builder()
                                        .dateDebut(LocalDateTime.of(2026, 6, 25, 9, 0))
                                        .centreExamen("Centre ATTT Tunis")
                                        .commentaires("Session du 25 Juin")
                                        .formateur(f1)
                                        .build();

                        // Examen Code passé (réussi) pour le Groupe 2
                        ExamenCode exCode4 = ExamenCode.builder()
                                        .dateDebut(LocalDateTime.of(2026, 5, 10, 9, 0))
                                        .centreExamen("Centre ATTT Ariana")
                                        .commentaires("Session réussie du 10 Mai")
                                        .formateur(f1)
                                        .build();

                        examenCodeRepo.saveAll(List.of(exCode1, exCode2, exCode3, exCode4));

                        // Inscriptions examens code
                        inscExamenCodeRepo.saveAll(List.of(
                                        InscriptionExamenCode.builder().contrat(c1).examenCode(exCode1)
                                                        .statut(StatutExamenCode.PLANIFIE).build(),
                                        InscriptionExamenCode.builder().contrat(c2).examenCode(exCode1)
                                                        .statut(StatutExamenCode.PLANIFIE).build(),
                                        InscriptionExamenCode.builder().contrat(c3).examenCode(exCode2)
                                                        .statut(StatutExamenCode.PLANIFIE).build(),
                                        InscriptionExamenCode.builder().contrat(c4).examenCode(exCode2)
                                                        .statut(StatutExamenCode.PLANIFIE).build(),

                                        // Inscriptions Groupe 1 (Examen du 25 Juin PLANIFIE)
                                        InscriptionExamenCode.builder().contrat(c5).examenCode(exCode3)
                                                        .statut(StatutExamenCode.PLANIFIE).build(),
                                        InscriptionExamenCode.builder().contrat(c6).examenCode(exCode3)
                                                        .statut(StatutExamenCode.PLANIFIE).build(),
                                        InscriptionExamenCode.builder().contrat(c7).examenCode(exCode3)
                                                        .statut(StatutExamenCode.PLANIFIE).build(),

                                        // Inscriptions Groupe 2 (Examen passé REUSSI)
                                        InscriptionExamenCode.builder().contrat(c8).examenCode(exCode4)
                                                        .statut(StatutExamenCode.REUSSI).build(),
                                        InscriptionExamenCode.builder().contrat(c9).examenCode(exCode4)
                                                        .statut(StatutExamenCode.REUSSI).build()));

                        // === Examens Conduite ===
                        ExamenConduite exCond1 = ExamenConduite.builder()
                                        .dateExamen(java.time.LocalDate.of(2026, 4, 28))
                                        .heureExamen(java.time.LocalTime.of(13, 0))
                                        .centreExamen("Circuit La Marsa - Centre d'examen")
                                        .type(TypeExamenConduite.CONDUITE)
                                        .statut(StatutExamenConduite.PLANIFIE)
                                        .contrat(c1)
                                        .moniteur(m1)
                                        .commentaires("Examen conduite en circulation - Parcours type ville. Circuit Nord - 5km")
                                        .build();

                        ExamenConduite exCond2 = ExamenConduite.builder()
                                        .dateExamen(java.time.LocalDate.of(2026, 4, 30))
                                        .heureExamen(java.time.LocalTime.of(9, 0))
                                        .centreExamen("Parc Ariana - Centre d'examen")
                                        .type(TypeExamenConduite.PARC)
                                        .statut(StatutExamenConduite.PLANIFIE)
                                        .contrat(c2)
                                        .moniteur(m1)
                                        .commentaires("Examen manœuvres : créneau, épique, rangement. Parking Est")
                                        .build();

                        ExamenConduite exCond3 = ExamenConduite.builder()
                                        .dateExamen(java.time.LocalDate.of(2026, 5, 1))
                                        .heureExamen(java.time.LocalTime.of(14, 0))
                                        .centreExamen("Circuit La Marsa - Centre d'examen")
                                        .type(TypeExamenConduite.CONDUITE)
                                        .statut(StatutExamenConduite.PLANIFIE)
                                        .contrat(c3)
                                        .moniteur(m2)
                                        .commentaires("Examen conduite - Parcours autoroute + ville. Circuit Sud - 8km")
                                        .build();

                        examenConduiteRepo.saveAll(List.of(exCond1, exCond2, exCond3));

                        System.out.println("✅ Données initiales chargées avec succès!");
                        System.out.println("   Comptes disponibles:");
                        System.out.println("   - admin / admin123 (Admin)");
                        System.out.println("   - karim / karim123 (Moniteur)");
                        System.out.println("   - nadia / nadia123 (Moniteur)");
                        System.out.println("   - ahmed / ahmed123 (Formateur Code)");
                        System.out.println("   - fatma / fatma123 (Secrétaire)");
                        System.out.println("   - amira / amira123 (Élève)");
                        System.out.println("   - mohamed / mohamed123 (Élève)");
                        System.out.println("   - salma / salma123 (Élève)");
                        System.out.println("   - yassine / yassine123 (Élève)");
                        System.out.println("   --- Nouveaux Élèves (Examen 25/06) ---");
                        System.out.println("   - youssef / youssef123");
                        System.out.println("   - fatima / fatima123");
                        System.out.println("   - omar / omar123");
                        System.out.println("   --- Nouveaux Élèves (Code Réussi, en conduite) ---");
                        System.out.println("   - ali / ali123");
                        System.out.println("   - sara / sara123");
                };
        }
}
