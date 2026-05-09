# 📋 PLANIFICATION DÉTAILLÉE — Plateforme de Gestion d'Auto-École

> **Projet** : gestAutoEcole | **Stack** : Spring Boot 3 + JPA/Hibernate + Oracle  
> **Date** : 08/04/2026 | **Méthodologie** : Scrum (sprints de 2 semaines)

---

## 1. Vue Globale du Projet

### 1.1 Objectif
Développer une plateforme web complète de gestion d'une auto-école couvrant l'ensemble du cycle de vie d'un élève : inscription → contrat → formation (code + conduite) → examens → obtention du permis, avec suivi financier, gestion du parc automobile, notifications et reporting.

### 1.2 Règle Métier Fondamentale
> [!IMPORTANT]
> **Tout passe par CONTRAT.** L'entité `Contrat` est le pivot central du système. Les séances de conduite, inscriptions aux séances de code, paiements et examens sont tous rattachés à un contrat, et non directement à un élève. Un élève peut avoir plusieurs contrats (un par type de permis).

### 1.3 Acteurs du Système

| Acteur | Rôle (TypeRole) | Périmètre |
|--------|-----------------|-----------|
| **Administrateur** | — | Gestion globale : employés, élèves, véhicules, affectations, dashboard, rapports |
| **Secrétaire** | `SECRETAIRE` | Inscriptions, contrats, paiements, gestion élèves |
| **Moniteur** | `MONITEUR` | Séances conduite, demandes, examens conduite, incidents véhicule |
| **Formateur Code** | `FORMATEUR_CODE` | Séances code, présences code |
| **Élève** | `ELEVE` | Demandes séances, inscriptions code, consultations, profil |

### 1.4 Entités Principales (existantes dans le codebase)

```mermaid
erDiagram
    Utilisateur ||--o| Compte : possede
    Utilisateur ||--o{ Notification : recoit
    Employe |o--|| Utilisateur : herite
    Moniteur |o--|| Employe : herite
    FormateurCode |o--|| Employe : herite
    Eleve |o--|| Utilisateur : herite
    Eleve ||--o{ Contrat : possede
    Eleve ||--o{ DemandeSeanceConduite : fait
    Contrat }o--|| Permis : concerne
    Contrat }o--|| Moniteur : encadre
    Contrat ||--o{ SeanceConduite : contient
    Contrat ||--o{ Paiement : recoit
    Contrat ||--o{ InscriptionSeance : contient
    Contrat ||--o{ InscriptionExamenCode : contient
    Contrat ||--o{ ExamenConduite : planifie
    SeanceConduite }o--|| Vehicule : utilise
    SeanceConduite }o--|| Moniteur : anime
    SeanceCode }o--|| FormateurCode : anime
    SeanceCode ||--o{ InscriptionSeance : contient
    ExamenCode ||--o{ InscriptionExamenCode : contient
    Vehicule ||--o{ AffectationVehicule : affecte
    Moniteur ||--o{ AffectationVehicule : recoit
```

---

## 2. Décomposition par Module

### Module 1 — Gestion des Utilisateurs
| UC | Fonctionnalité | Acteur |
|----|---------------|--------|
| UC01 | Gérer employés (CRUD moniteurs, formateurs, secrétaires) | Administrateur |
| UC02 | Gérer élèves (consultation, modification, archivage) | Administrateur, Secrétaire |
| UC03 | Affecter élève à moniteur (via Contrat) | Administrateur |

**Entités** : `Utilisateur`, `Employe`, `Moniteur`, `FormateurCode`, `Eleve`, `Compte`  
**Services** : `UtilisateurService`, `EmployeService`, `EleveService`  
**Controllers** : `EmployeController`, `EleveController`

---

### Module 2 — Gestion des Inscriptions
| UC | Fonctionnalité | Acteur |
|----|---------------|--------|
| UC04 | Inscrire élève (dossier + documents + contrat PDF + 1er paiement) | Secrétaire |

**Entités** : `Contrat`, `Document`, `Permis`, `Paiement`, `RepresentantLegal`  
**Services** : `InscriptionService`, `ContratService`, `DocumentService`  
**Controllers** : `InscriptionController`, `ContratController`

---

### Module 3 — Séances de Conduite
| UC | Fonctionnalité | Acteur |
|----|---------------|--------|
| UC05 | Demander séance conduite | Élève |
| UC06 | Planifier séance conduite | Moniteur |
| UC07 | Valider demande séance (accept/refus + alerte dette) | Moniteur |
| UC08 | Accepter séance planifiée | Élève |
| UC09 | Marquer présence séance | Moniteur |
| UC10 | Annuler séance conduite | Moniteur, Élève |
| UC11 | Consulter planning conduite | Moniteur, Élève |

**Entités** : `DemandeSeanceConduite`, `SeanceConduite`, `ConfigurationSeance`  
**Services** : `SeanceConduiteService`, `DemandeSeanceService`, `PlanningService`, `DetteService`  
**Controllers** : `SeanceConduiteController`, `DemandeSeanceController`, `PlanningController`

---

### Module 4 — Séances de Code
| UC | Fonctionnalité | Acteur |
|----|---------------|--------|
| UC12 | Créer séance code (avec capacité max) | Formateur Code |
| UC13 | S'inscrire à séance code | Élève |
| UC14 | Marquer présence code | Formateur Code |
| UC15 | Consulter séances code | Formateur Code, Élève |

**Entités** : `SeanceCode`, `InscriptionSeance`  
**Services** : `SeanceCodeService`, `InscriptionSeanceService`  
**Controllers** : `SeanceCodeController`

---

### Module 5 — Examens
| UC | Fonctionnalité | Acteur |
|----|---------------|--------|
| UC17 | Planifier examen (conduite) | Moniteur |
| UC18 | Saisir résultat examen | Moniteur |
| UC19 | Consulter résultats examens | Élève, Moniteur |

**Entités** : `ExamenConduite`, `ExamenCode`, `InscriptionExamenCode`  
**Services** : `ExamenConduiteService`, `ExamenCodeService`  
**Controllers** : `ExamenConduiteController`, `ExamenCodeController`

---

### Module 6 — Gestion Financière
| UC | Fonctionnalité | Acteur |
|----|---------------|--------|
| UC20 | Enregistrer paiement + génération reçu PDF | Secrétaire, Admin |
| UC21 | Consulter paiements (historique, filtres, export) | Secrétaire, Élève, Admin |

**Entités** : `Paiement`, `Depense`  
**Services** : `PaiementService`, `DetteService`, `RecuPdfService`  
**Controllers** : `PaiementController`

---

### Module 7 — Gestion Véhicules
| UC | Fonctionnalité | Acteur |
|----|---------------|--------|
| UC24 | Gérer véhicules (CRUD + maintenance) | Administrateur |
| UC25 | Signaler incident véhicule | Moniteur |
| UC26 | Consulter état véhicules (historique, alertes) | Administrateur |

**Entités** : `Vehicule`, `AffectationVehicule`  
**Services** : `VehiculeService`, `IncidentService`  
**Controllers** : `VehiculeController`

---

### Module 8 — Notifications
| UC | Fonctionnalité | Acteur |
|----|---------------|--------|
| UC27 | Recevoir et consulter notifications | Tous |

**Entités** : `Notification`  
**Services** : `NotificationService`  
**Controllers** : `NotificationController`

---

### Module 9 — Statistiques & Reporting
| UC | Fonctionnalité | Acteur |
|----|---------------|--------|
| UC28 | Consulter tableau de bord (KPIs) | Administrateur |
| UC29 | Générer rapports (PDF, Excel, CSV) | Administrateur |

**Services** : `StatistiquesService`, `RapportService`  
**Controllers** : `DashboardController`, `RapportController`

---

### Module 10 — Profil Utilisateur
| UC | Fonctionnalité | Acteur |
|----|---------------|--------|
| UC30 | Consulter profil | Élève |
| UC31 | Modifier profil (téléphone, email, adresse) | Élève |

**Services** : `ProfilService`  
**Controllers** : `ProfilController`

---

## 3. Product Backlog

### Priorité HIGH — Fondations et Flux Principal

| ID | User Story | UC | Module | Pts |
|----|-----------|-----|--------|-----|
| US-01 | En tant qu'**administrateur**, je veux créer/modifier/supprimer des comptes employés (moniteurs, formateurs, secrétaires) afin de gérer le personnel de l'auto-école | UC01 | 1 | 8 |
| US-02 | En tant qu'**administrateur/secrétaire**, je veux consulter et modifier les informations des élèves afin de maintenir les dossiers à jour | UC02 | 1 | 5 |
| US-03 | En tant qu'**administrateur**, je veux affecter un élève à un moniteur via son contrat afin de lui assigner un encadrant pour la conduite | UC03 | 1 | 5 |
| US-04 | En tant que **secrétaire**, je veux inscrire un nouvel élève (saisie info, upload documents, sélection formule, génération contrat PDF, 1er paiement) afin de créer son dossier complet | UC04 | 2 | 13 |
| US-05 | En tant qu'**élève**, je veux demander une séance de conduite en sélectionnant un créneau afin de planifier ma formation | UC05 | 3 | 8 |
| US-06 | En tant que **moniteur**, je veux planifier directement une séance de conduite pour un de mes élèves afin d'organiser la formation | UC06 | 3 | 8 |
| US-07 | En tant que **moniteur**, je veux valider ou refuser une demande de séance en voyant l'alerte de dette de l'élève afin de décider en connaissance de cause | UC07 | 3 | 8 |
| US-08 | En tant qu'**élève**, je veux accepter ou refuser une séance planifiée par mon moniteur afin de confirmer ma disponibilité | UC08 | 3 | 5 |
| US-09 | En tant que **moniteur**, je veux marquer la présence d'un élève et saisir un compte-rendu afin de tracer le déroulement de la séance | UC09 | 3 | 5 |
| US-10 | En tant que **secrétaire/admin**, je veux enregistrer un paiement et générer automatiquement un reçu PDF afin de suivre les finances | UC20 | 6 | 8 |
| US-11 | En tant que **système**, je veux calculer automatiquement la dette conduite/code par contrat afin d'alerter les moniteurs | — | 6 | 13 |

### Priorité MEDIUM — Fonctionnalités Complémentaires

| ID | User Story | UC | Module | Pts |
|----|-----------|-----|--------|-----|
| US-12 | En tant que **moniteur/élève**, je veux annuler une séance de conduite avec motif obligatoire afin de libérer le créneau | UC10 | 3 | 5 |
| US-13 | En tant que **moniteur/élève**, je veux consulter le planning de conduite (jour/semaine/mois) avec code couleur par statut afin de visualiser l'agenda | UC11 | 3 | 5 |
| US-14 | En tant que **formateur code**, je veux créer une séance de code avec capacité max prédéfinie afin d'organiser la formation théorique | UC12 | 4 | 5 |
| US-15 | En tant qu'**élève**, je veux m'inscrire à une séance de code disponible afin de suivre la formation théorique | UC13 | 4 | 5 |
| US-16 | En tant que **formateur code**, je veux marquer la présence des élèves inscrits afin de tracer l'assiduité | UC14 | 4 | 5 |
| US-17 | En tant que **formateur/élève**, je veux consulter la liste des séances code (disponibles ou inscrites) afin de planifier la formation | UC15 | 4 | 3 |
| US-18 | En tant que **moniteur**, je veux planifier un examen de conduite pour un élève afin de fixer la date d'épreuve | UC17 | 5 | 5 |
| US-19 | En tant que **moniteur**, je veux saisir le résultat d'un examen (Réussi/Échoué) afin de mettre à jour le dossier de l'élève | UC18 | 5 | 8 |
| US-20 | En tant qu'**élève/moniteur**, je veux consulter l'historique et les résultats des examens afin de suivre la progression | UC19 | 5 | 3 |
| US-21 | En tant que **secrétaire/élève/admin**, je veux consulter l'historique des paiements avec filtres et export afin d'assurer la traçabilité | UC21 | 6 | 5 |
| US-22 | En tant qu'**administrateur**, je veux gérer le parc automobile (CRUD + maintenance) afin de suivre l'état des véhicules | UC24 | 7 | 5 |
| US-23 | En tant que **moniteur**, je veux signaler un incident véhicule avec évaluation de gravité afin d'alerter l'administrateur | UC25 | 7 | 5 |

### Priorité LOW — Fonctionnalités Avancées

| ID | User Story | UC | Module | Pts |
|----|-----------|-----|--------|-----|
| US-24 | En tant qu'**administrateur**, je veux consulter l'état et l'historique de chaque véhicule afin de planifier la maintenance | UC26 | 7 | 3 |
| US-25 | En tant qu'**utilisateur**, je veux recevoir des notifications en temps réel avec badge de non-lues afin d'être informé des événements | UC27 | 8 | 8 |
| US-26 | En tant qu'**administrateur**, je veux consulter un tableau de bord avec KPIs (élèves actifs, séances, revenus, taux réussite) afin de piloter l'activité | UC28 | 9 | 8 |
| US-27 | En tant qu'**administrateur**, je veux générer des rapports personnalisés (activité, financier, pédagogique) en PDF/Excel afin d'analyser l'activité | UC29 | 9 | 8 |
| US-28 | En tant qu'**élève**, je veux consulter mon profil complet (infos, moniteur, heures, examens, solde) afin de suivre ma progression | UC30 | 10 | 3 |
| US-29 | En tant qu'**élève**, je veux modifier certaines informations de mon profil (téléphone, email, adresse) afin de les maintenir à jour | UC31 | 10 | 3 |

---

## 4. Plan des Sprints

### Sprint 1 — Fondations & Authentification (Semaines 1-2)

**🎯 Objectif** : Infrastructure technique, sécurité, et gestion des utilisateurs de base

| US | Description | Pts |
|----|------------|-----|
| US-00 | Configuration Spring Security + JWT + rôles (ADMIN, SECRETAIRE, MONITEUR, FORMATEUR_CODE, ELEVE) | 8 |
| US-01 | CRUD Employés (Moniteur, FormateurCode, Secrétaire) | 8 |
| US-02 | Gestion Élèves (consultation, modification, archivage) | 5 |
| US-03 | Affectation élève → moniteur (via Contrat) | 5 |

**Vélocité** : 26 pts  
**✅ Résultat attendu** :
- Authentification JWT fonctionnelle avec 4 rôles
- CRUD complet des employés et élèves
- APIs REST : `/api/auth/**`, `/api/employes/**`, `/api/eleves/**`
- Tests unitaires des services

---

### Sprint 2 — Inscription & Contrat (Semaines 3-4)

**🎯 Objectif** : Processus complet d'inscription et gestion financière de base

| US | Description | Pts |
|----|------------|-----|
| US-04 | Inscription complète (formulaire + documents + contrat PDF + 1er paiement) | 13 |
| US-10 | Enregistrement paiement + génération reçu PDF | 8 |
| US-11 | Logique de calcul de dette (conduite + code) par contrat | 13 |

**Vélocité** : 34 pts  
**✅ Résultat attendu** :
- Processus d'inscription end-to-end
- Génération contrat PDF et reçu PDF
- Service de calcul de dette FORMATION_CONDUITE / FORMATION_CODE
- APIs : `/api/inscriptions/**`, `/api/contrats/**`, `/api/paiements/**`

---

### Sprint 3 — Séances de Conduite (Semaines 5-6)

**🎯 Objectif** : Cycle complet des séances de conduite avec gestion de dette

| US | Description | Pts |
|----|------------|-----|
| US-05 | Demande séance conduite (élève) | 8 |
| US-06 | Planification séance conduite (moniteur) | 8 |
| US-07 | Validation demande avec alerte dette | 8 |
| US-08 | Acceptation séance planifiée (élève) | 5 |
| US-09 | Marquage présence + compte-rendu | 5 |

**Vélocité** : 34 pts  
**✅ Résultat attendu** :
- Workflow complet : Demande → Validation → Confirmation → Présence
- Alerte dette calculée automatiquement pour le moniteur
- Cumul des heures de conduite par contrat
- Vérification des conflits horaires
- APIs : `/api/demandes-seance/**`, `/api/seances-conduite/**`

---

### Sprint 4 — Séances Code & Examens (Semaines 7-8)

**🎯 Objectif** : Formation théorique et gestion des examens

| US | Description | Pts |
|----|------------|-----|
| US-14 | Création séance code (formateur) | 5 |
| US-15 | Inscription séance code (élève) | 5 |
| US-16 | Marquage présence code | 5 |
| US-17 | Consultation séances code | 3 |
| US-18 | Planification examen conduite | 5 |
| US-19 | Saisie résultat examen (+ mise à jour statut élève) | 8 |
| US-20 | Consultation résultats examens | 3 |

**Vélocité** : 34 pts  
**✅ Résultat attendu** :
- CRUD séances code avec gestion de capacité
- Inscription avec vérification places restantes
- Workflow examen : Planification → Résultat → Mise à jour statut
- Si Park réussi → `StatutEleve.PERMIS_OBTENU` + archivage
- APIs : `/api/seances-code/**`, `/api/examens/**`

---

### Sprint 5 — Véhicules, Notifications & Planning (Semaines 9-10)

**🎯 Objectif** : Modules supports et transversaux

| US | Description | Pts |
|----|------------|-----|
| US-12 | Annulation séance conduite | 5 |
| US-13 | Consultation planning (vues jour/semaine/mois) | 5 |
| US-21 | Consultation paiements (historique + export) | 5 |
| US-22 | Gestion parc automobile (CRUD) | 5 |
| US-23 | Signalement incident véhicule | 5 |
| US-24 | Consultation état véhicules | 3 |
| US-25 | Système de notifications (in-app) | 8 |

**Vélocité** : 36 pts  
**✅ Résultat attendu** :
- Gestion complète du parc auto avec incidents
- Notifications in-app pour tous les événements métier
- Planning conduite avec vues multiples et filtres
- APIs : `/api/vehicules/**`, `/api/notifications/**`, `/api/planning/**`

---

### Sprint 6 — Dashboard, Reporting & Profil (Semaines 11-12)

**🎯 Objectif** : Pilotage, rapports et finitions

| US | Description | Pts |
|----|------------|-----|
| US-26 | Tableau de bord KPIs | 8 |
| US-27 | Génération rapports (PDF/Excel/CSV) | 8 |
| US-28 | Consultation profil élève | 3 |
| US-29 | Modification profil | 3 |

**Vélocité** : 22 pts  
**✅ Résultat attendu** :
- Dashboard administrateur avec graphiques temps réel
- Export rapports multi-formats
- Profil élève complet en lecture + modification partielle
- APIs : `/api/dashboard/**`, `/api/rapports/**`, `/api/profil/**`
- **Tests d'intégration end-to-end**

---

## 5. Dépendances entre Modules

```mermaid
graph TD
    A["🔐 Authentification & Sécurité<br/>(Spring Security + JWT)"] --> B["👥 Module 1<br/>Gestion Utilisateurs<br/>(UC01, UC02, UC03)"]
    B --> C["📝 Module 2<br/>Inscriptions & Contrats<br/>(UC04)"]
    C --> D["💰 Module 6<br/>Gestion Financière<br/>(UC20, UC21)"]
    C --> E["🚗 Module 3<br/>Séances Conduite<br/>(UC05-UC11)"]
    C --> F["📚 Module 4<br/>Séances Code<br/>(UC12-UC15)"]
    D --> E
    D --> G["📋 Module 5<br/>Examens<br/>(UC17-UC19)"]
    E --> G
    F --> G
    B --> H["🚙 Module 7<br/>Véhicules<br/>(UC24-UC26)"]
    H --> E
    B --> I["🔔 Module 8<br/>Notifications<br/>(UC27)"]
    I -.-> E
    I -.-> F
    I -.-> G
    B --> J["📊 Module 9<br/>Statistiques<br/>(UC28, UC29)"]
    B --> K["👤 Module 10<br/>Profil<br/>(UC30, UC31)"]

    style A fill:#e74c3c,color:#fff
    style B fill:#3498db,color:#fff
    style C fill:#2ecc71,color:#fff
    style D fill:#f39c12,color:#fff
    style E fill:#9b59b6,color:#fff
    style F fill:#1abc9c,color:#fff
    style G fill:#e67e22,color:#fff
```

### Matrice des Dépendances

| Module | Dépend de |
|--------|-----------|
| **M1** Utilisateurs | Authentification (JWT) |
| **M2** Inscriptions | M1 (Eleve, Moniteur existants) |
| **M3** Séances Conduite | M2 (Contrat existant), M6 (calcul dette), M7 (Véhicule dispo) |
| **M4** Séances Code | M2 (Contrat existant) |
| **M5** Examens | M3 (heures min conduite), M4 (code réussi), M6 (pas de dette bloquante) |
| **M6** Financier | M2 (Contrat + Paiement) |
| **M7** Véhicules | M1 (Moniteur pour affectation) |
| **M8** Notifications | Transversal — tous modules |
| **M9** Statistiques | Transversal — agrège données de M1 à M7 |
| **M10** Profil | M1 (Utilisateur) |

---

## 6. Architecture Technique Proposée

### 6.1 Stack Technologique

| Couche | Technologie |
|--------|-------------|
| **Backend** | Spring Boot 3.x + Java 17+ |
| **ORM** | Spring Data JPA / Hibernate |
| **Base de données** | Oracle |
| **Sécurité** | Spring Security + JWT |
| **PDF** | iTextPDF / JasperReports |
| **Export** | Apache POI (Excel), OpenCSV |
| **API Docs** | SpringDoc OpenAPI (Swagger) |
| **Tests** | JUnit 5 + Mockito + Testcontainers |
| **Build** | Maven |

### 6.2 Organisation des Packages

```
com.autoecole/
├── config/                          # Configuration Spring
│   ├── SecurityConfig.java
│   ├── JwtConfig.java
│   ├── CorsConfig.java
│   └── SwaggerConfig.java
│
├── security/                        # Sécurité JWT
│   ├── JwtTokenProvider.java
│   ├── JwtAuthenticationFilter.java
│   ├── JwtAuthenticationEntryPoint.java
│   └── CustomUserDetailsService.java
│
├── entity/                          # Entités JPA ✅ (existant)
│   ├── Utilisateur.java
│   ├── Employe.java
│   ├── Moniteur.java
│   ├── FormateurCode.java
│   ├── Eleve.java
│   ├── Compte.java
│   ├── Contrat.java
│   ├── SeanceConduite.java
│   ├── DemandeSeanceConduite.java
│   ├── SeanceCode.java
│   ├── InscriptionSeance.java
│   ├── ExamenConduite.java
│   ├── ExamenCode.java
│   ├── InscriptionExamenCode.java
│   ├── Paiement.java
│   ├── Vehicule.java
│   ├── AffectationVehicule.java
│   ├── Notification.java
│   ├── Document.java
│   ├── Permis.java
│   ├── ConfigurationSeance.java
│   ├── Depense.java
│   ├── RepresentantLegal.java
│   ├── AutoEcole.java
│   └── enums/                       # Enums ✅ (existant)
│
├── repository/                      # Repositories JPA ✅ (existant)
│
├── dto/                             # Data Transfer Objects
│   ├── request/                     # DTOs d'entrée
│   │   ├── InscriptionRequest.java
│   │   ├── PaiementRequest.java
│   │   ├── DemandeSeanceRequest.java
│   │   └── ...
│   └── response/                    # DTOs de sortie
│       ├── EleveResponse.java
│       ├── ContratResponse.java
│       ├── DetteResponse.java
│       └── ...
│
├── mapper/                          # MapStruct mappers
│   ├── EleveMapper.java
│   ├── ContratMapper.java
│   └── ...
│
├── service/                         # Logique métier
│   ├── auth/
│   │   └── AuthService.java
│   ├── utilisateur/
│   │   ├── EmployeService.java
│   │   └── EleveService.java
│   ├── inscription/
│   │   ├── InscriptionService.java
│   │   └── ContratService.java
│   ├── conduite/
│   │   ├── SeanceConduiteService.java
│   │   ├── DemandeSeanceService.java
│   │   └── PlanningService.java
│   ├── code/
│   │   ├── SeanceCodeService.java
│   │   └── InscriptionSeanceService.java
│   ├── examen/
│   │   ├── ExamenConduiteService.java
│   │   └── ExamenCodeService.java
│   ├── finance/
│   │   ├── PaiementService.java
│   │   ├── DetteService.java
│   │   └── RecuPdfService.java
│   ├── vehicule/
│   │   └── VehiculeService.java
│   ├── notification/
│   │   └── NotificationService.java
│   ├── statistique/
│   │   ├── StatistiquesService.java
│   │   └── RapportService.java
│   └── profil/
│       └── ProfilService.java
│
├── controller/                      # API REST
│   ├── AuthController.java
│   ├── EmployeController.java
│   ├── EleveController.java
│   ├── InscriptionController.java
│   ├── ContratController.java
│   ├── SeanceConduiteController.java
│   ├── DemandeSeanceController.java
│   ├── PlanningController.java
│   ├── SeanceCodeController.java
│   ├── ExamenConduiteController.java
│   ├── ExamenCodeController.java
│   ├── PaiementController.java
│   ├── VehiculeController.java
│   ├── NotificationController.java
│   ├── DashboardController.java
│   ├── RapportController.java
│   └── ProfilController.java
│
├── exception/                       # Exceptions métier
│   ├── GlobalExceptionHandler.java
│   ├── ResourceNotFoundException.java
│   ├── DetteBloquanteException.java
│   ├── ConflitHoraireException.java
│   ├── CapaciteMaxAtteinte.java
│   └── BusinessRuleException.java
│
└── util/                            # Utilitaires
    ├── PdfGenerator.java
    └── DateUtils.java
```

### 6.3 Services Métiers Clés

#### `DetteService` — Calcul de dette par type de formation

```java
public class DetteService {
    // RM-DETTE-01 : Dette conduite = (heures × tarif) - paiements FORMATION_CONDUITE
    BigDecimal calculerDetteConduite(Contrat contrat);
    
    // RM-DETTE-02 : Dette code = (séances × tarif) - paiements FORMATION_CODE
    BigDecimal calculerDetteCode(Contrat contrat);
    
    // Alerte à afficher au moniteur lors validation demande
    DetteResponse getAlerteDette(Long contratId, TypePaiement type);
}
```

#### `SeanceConduiteService` — Workflow séances conduite

```java
public class SeanceConduiteService {
    // UC05 : Élève demande → statut EN_ATTENTE
    DemandeSeanceConduite creerDemande(Long eleveId, DemandeSeanceRequest req);
    
    // UC07 : Moniteur valide/refuse + calcul dette auto
    SeanceConduite validerDemande(Long demandeId, boolean accepter, String motif);
    
    // UC06 : Moniteur planifie directement → statut EN_ATTENTE
    SeanceConduite planifierSeance(Long moniteurId, PlanificationRequest req);
    
    // UC08 : Élève accepte → CONFIRMEE / refuse 
    void repondreSeancePlanifiee(Long seanceId, boolean accepter);
    
    // UC09 : Moniteur marque présence → cumul heures si PRESENT
    void marquerPresence(Long seanceId, StatutPresence statut, String remarques);
    
    // UC10 : Annulation avec motif obligatoire
    void annulerSeance(Long seanceId, String motif);
    
    // Vérification conflit horaire moniteur + véhicule
    boolean verifierConflitHoraire(Long moniteurId, LocalDateTime debut, LocalDateTime fin);
}
```

### 6.4 Endpoints API REST Principaux

| Méthode | Endpoint | Description | Rôle |
|---------|----------|-------------|------|
| `POST` | `/api/auth/login` | Authentification | Public |
| `POST` | `/api/auth/register` | Création compte | Admin |
| `GET/POST/PUT/DELETE` | `/api/employes/**` | CRUD employés | Admin |
| `GET/PUT` | `/api/eleves/**` | Gestion élèves | Admin, Secrétaire |
| `POST` | `/api/inscriptions` | Inscription complète | Secrétaire |
| `GET/POST` | `/api/contrats/**` | Gestion contrats | Admin, Secrétaire |
| `POST` | `/api/demandes-seance` | Demander séance | Élève |
| `PUT` | `/api/demandes-seance/{id}/valider` | Valider demande | Moniteur |
| `POST` | `/api/seances-conduite` | Planifier séance | Moniteur |
| `PUT` | `/api/seances-conduite/{id}/presence` | Marquer présence | Moniteur |
| `POST` | `/api/seances-code` | Créer séance code | Formateur |
| `POST` | `/api/seances-code/{id}/inscription` | S'inscrire | Élève |
| `PUT` | `/api/seances-code/{id}/presence` | Marquer présence code | Formateur |
| `POST` | `/api/examens-conduite` | Planifier examen | Moniteur |
| `PUT` | `/api/examens-conduite/{id}/resultat` | Saisir résultat | Moniteur |
| `POST` | `/api/paiements` | Enregistrer paiement | Secrétaire, Admin |
| `GET` | `/api/paiements/contrat/{id}` | Historique paiements | Tous |
| `GET` | `/api/dette/contrat/{id}` | Consultation dette | Moniteur, Secrétaire |
| `GET/POST/PUT` | `/api/vehicules/**` | Gestion véhicules | Admin |
| `POST` | `/api/vehicules/{id}/incident` | Signaler incident | Moniteur |
| `GET` | `/api/notifications` | Liste notifications | Tous |
| `GET` | `/api/dashboard` | Tableau de bord KPIs | Admin |
| `GET` | `/api/rapports` | Générer rapport | Admin |
| `GET/PUT` | `/api/profil` | Profil utilisateur | Élève |

---

## 7. Risques et Points Critiques

### 🔴 Risques Élevés

| # | Risque | Impact | Mitigation |
|---|--------|--------|------------|
| R1 | **Cohérence du calcul de dette** — Incohérence entre paiements et heures effectuées si les transactions ne sont pas atomiques | Blocage séances injustifié ou dette ignorée | Utiliser `@Transactional`, recalculer la dette à chaque opération, ne pas stocker la dette mais la calculer dynamiquement |
| R2 | **Conflits horaires** — Deux séances planifiées au même créneau pour un moniteur ou un véhicule | Planning incohérent | Verrouillage pessimiste (`SELECT FOR UPDATE`) sur les créneaux, validation côté service avant persistance |
| R3 | **Synchronisation planning temps réel** — Modifications concurrentes du planning par moniteur et élève | Données obsolètes affichées | Utiliser le versioning optimiste (`@Version`), WebSocket pour push notifications |

### 🟡 Risques Moyens

| # | Risque | Impact | Mitigation |
|---|--------|--------|------------|
| R4 | **Génération PDF** — Performance lors de la génération simultanée de contrats et reçus | Latence API | Génération asynchrone (`@Async`), mise en file d'attente |
| R5 | **Gestion de dette multi-type** — Un élève a potentiellement une dette conduite ET une dette code sur le même contrat | Complexité business | Séparer clairement les calculs par `TypePaiement`, tests unitaires exhaustifs |
| R6 | **Expiration automatique** — Séances non répondues sous 24h doivent être annulées auto | Séances fantômes | Scheduler Spring (`@Scheduled`) avec cron job toutes les heures |

### 🟢 Points d'Attention

| # | Point | Recommandation |
|---|-------|----------------|
| P1 | **Archivage élève** — Un élève ne peut pas être supprimé, seulement archivé | Soft delete via `StatutEleve.ARCHIVE`, filtrer les requêtes |
| P2 | **Modification après permis obtenu** — RM-04 : dossier en lecture seule | Vérification dans le service avant toute modification |
| P3 | **Numérotation reçus** — Séquentielle et unique | Utiliser une séquence Oracle dédiée |
| P4 | **Limite moniteur** — Max 8h/jour de conduite | Validation dans `SeanceConduiteService` : somme des heures planifiées par jour |
| P5 | **Capacité séance code** — Définie par formateur via `nbElevesParSeanceCode` | Vérification atomique avant inscription (`synchronized` ou lock DB) |

### Bonnes Pratiques Recommandées

> [!TIP]
> - **DTO systématique** : Ne jamais exposer les entités JPA directement dans les controllers
> - **Validation** : Utiliser `@Valid` + Bean Validation sur tous les DTOs d'entrée
> - **Pagination** : `Pageable` sur toutes les listes (élèves, séances, paiements)
> - **Audit** : `@CreatedDate`, `@LastModifiedDate` via Spring Data Auditing
> - **Logging** : SLF4J structuré sur chaque opération métier critique
> - **Tests** : Couverture minimale 80% sur les services métier, focus sur `DetteService` et `SeanceConduiteService`
