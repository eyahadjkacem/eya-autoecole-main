# Auto-École Intelligente — Progress Tracker

> **Project**: Tunisian Driving School Management Platform
> **Stack**: Spring Boot 3.2.5 + JPA/Hibernate + H2 (dev) / Oracle (prod) | React + Vite + TypeScript + Tailwind CSS
> **Java**: 17 (IMPORTANT: Maven uses Java 25 by default — run with `JAVA_HOME=/Users/jalel/Library/Java/JavaVirtualMachines/ms-17.0.17/Contents/Home`)

---

## How to Run

```bash
# Backend (port 8080)
cd /Users/jalel/Documents/Projects/auto-ecole
JAVA_HOME=/Users/jalel/Library/Java/JavaVirtualMachines/ms-17.0.17/Contents/Home mvn spring-boot:run

# Frontend (port 5173)
cd "/Users/jalel/Documents/Projects/auto-ecole/Auto-école intelligente web app"
npm run dev
```

**Demo Accounts** (seeded automatically on startup):

| Login    | Password    | Role            |
|----------|-------------|-----------------|
| admin    | admin123    | Administrateur  |
| fatma    | fatma123    | Secrétaire      |
| karim    | karim123    | Moniteur        |
| nadia    | nadia123    | Moniteur        |
| ahmed    | ahmed123    | Formateur Code  |
| amira    | amira123    | Élève           |
| mohamed  | mohamed123  | Élève           |
| salma    | salma123    | Élève           |
| yassine  | yassine123  | Élève           |

---

## What's Done

### Sprint 1 — Backend Foundations ✅

- [x] **Project scaffolding** — Maven Spring Boot 3.2.5, pom.xml with all dependencies
- [x] **13 Enums** — StatutEleve, StatutSeance, StatutPresence, StatutDemandeSeance, StatutExamenCode, StatutExamenConduite, TypeExamenConduite, TypeRole, TypeDepense, ModePaiement, StatutPaiement, PrioriteNotification, StatutVehicule
- [x] **20+ JPA Entities** — Full inheritance hierarchy (Utilisateur → Employe → Moniteur/FormateurCode/Secretaire, Utilisateur → Eleve), Contrat as pivot entity, all association classes
- [x] **18 Repositories** — Spring Data JPA with custom queries
- [x] **JWT Security** — JwtTokenProvider, JwtAuthenticationFilter, CustomUserDetailsService, SecurityConfig with role-based access
- [x] **DTOs** — Request/Response DTOs for auth, employees, students, inscriptions, vehicles, payments
- [x] **Mappers** — EmployeMapper, EleveMapper
- [x] **Exception Handling** — GlobalExceptionHandler, ResourceNotFoundException, BusinessRuleException
- [x] **CORS Config** — Allows React dev server (localhost:3000/5173)

### Backend API Endpoints ✅

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| POST | `/api/auth/login` | JWT authentication | Public |
| GET | `/api/employes/moniteurs` | List moniteurs (paginated) | ADMIN |
| GET | `/api/employes/formateurs` | List formateurs (paginated) | ADMIN |
| GET | `/api/employes/secretaires` | List secretaires (paginated) | ADMIN |
| POST | `/api/employes` | Create employee | ADMIN |
| PUT | `/api/employes/{id}` | Update employee | ADMIN |
| DELETE | `/api/employes/{id}?role=X` | Deactivate employee | ADMIN |
| GET | `/api/eleves` | List students (paginated) | ADMIN, SECRETAIRE, MONITEUR |
| GET | `/api/eleves/{id}` | Get student details | ADMIN, SECRETAIRE, MONITEUR |
| PUT | `/api/eleves/{id}` | Update student | ADMIN, SECRETAIRE |
| PUT | `/api/eleves/{id}/archiver` | Archive student | ADMIN, SECRETAIRE |
| GET | `/api/eleves/search?q=X` | Search students | ADMIN, SECRETAIRE, MONITEUR |
| POST | `/api/inscriptions` | Register new student (+ contract + payment) | ADMIN, SECRETAIRE |
| GET | `/api/contrats/eleve/{id}` | Get contracts by student | Authenticated |
| GET | `/api/vehicules` | List all vehicles | ADMIN, MONITEUR |
| POST | `/api/vehicules` | Create vehicle | ADMIN, MONITEUR |
| GET | `/api/paiements` | List all payments | ADMIN, SECRETAIRE, ELEVE |
| POST | `/api/paiements` | Record payment | ADMIN, SECRETAIRE, ELEVE |
| GET | `/api/permis` | List permit types | Authenticated |
| GET | `/api/stats` | Dashboard KPIs | ADMIN |
| — | `/swagger-ui.html` | Swagger API docs | Public |
| — | `/h2-console` | H2 database console | Public (dev only) |

### Seed Data ✅

- `DataInitializer.java` — loads on startup if DB is empty
- 1 Auto-École, 1 ConfigurationSeance, 2 Permis types (A, B)
- 1 Admin, 2 Moniteurs, 1 Formateur, 1 Secrétaire, 4 Élèves
- 4 Contrats, 5 Paiements, 6 Séances Conduite, 3 Séances Code, 7 Inscriptions Séance

### Frontend — Figma UI Integration ✅

- [x] **Figma export** integrated (React + Vite + Tailwind CSS + Radix UI)
- [x] **Auth context** — AuthProvider with login/logout, JWT stored in localStorage
- [x] **API client** — Axios instance with JWT interceptor + 401 redirect
- [x] **API services** — authService, eleveService, employeService, vehiculeService, paiementService, statsService, permisService, contratService, inscriptionService

### Frontend — Pages Wired to API ✅

- [x] **Login page** — Real authentication form + quick demo buttons for each role
- [x] **Admin Dashboard** — All 6 tabs (Dashboard, Planning, Élèves, Employés, Véhicules, Paiements) fetching real data from API
- [x] **Add Élève modal** — Inscription form → calls POST /api/inscriptions → creates student + contract + first payment
- [x] **Add Employé modal** — Create moniteur/formateur/secrétaire with role-specific fields
- [x] **Add Véhicule modal** — Vehicle registration form
- [x] **Add Paiement modal** — Payment recording with élève/contrat selection

### Frontend — Pages Still Using Mock Data ⚠️

- [ ] **Secrétaire Dashboard** — Uses mockData.ts (candidat form, documents, paiements)
- [ ] **Moniteur Dashboard** — Uses mockData.ts (séances, présence, examens)
- [ ] **Formateur Dashboard** — Uses mockData.ts (planning, séances code, présence, notes)
- [ ] **Élève Dashboard** — Uses mockData.ts (planning, demandes, paiements, notes)
- [ ] **WeeklySchedule component** — Uses hardcoded scheduleEvents from mockData.ts

---

## What's Next

### Sprint 2 — Inscription & Contrat Flow
- [ ] Complete inscription process (document upload, contract PDF generation)
- [ ] Wire Secrétaire dashboard to API (candidat registration, document management, payment recording)
- [ ] Debt calculation service (DetteService)

### Sprint 3 — Séances de Conduite
- [ ] Demande séance conduite (élève requests)
- [ ] Planification séance (moniteur plans)
- [ ] Validation/refus with debt alert
- [ ] Présence marking + hour accumulation
- [ ] Wire Moniteur dashboard to API

### Sprint 4 — Séances Code & Examens
- [ ] Séance code CRUD with capacity management
- [ ] Student enrollment in code sessions
- [ ] Presence tracking for code sessions
- [ ] Exam planning and result recording
- [ ] Wire Formateur dashboard to API

### Sprint 5 — Véhicules, Notifications & Planning
- [ ] Vehicle-moniteur assignment management
- [ ] Incident reporting
- [ ] In-app notification system
- [ ] Weekly schedule component with real data
- [ ] Wire Élève dashboard to API

### Sprint 6 — Dashboard, Reporting & Profil
- [ ] Admin KPI dashboard with charts (Recharts)
- [ ] Report generation (PDF/Excel export)
- [ ] Student profile page
- [ ] Profile modification

### Technical Debt
- [ ] Switch from H2 to Oracle for production
- [ ] Add unit tests for services (especially DetteService, SeanceConduiteService)
- [ ] Add route guards (redirect to login if not authenticated, redirect to correct dashboard by role)
- [ ] Edit/Delete functionality for existing records (currently only Add works)
- [ ] Pagination controls in the UI (backend supports it, frontend doesn't show page controls)
- [ ] Form validation error display (backend returns field-level errors, frontend doesn't show them per-field)

---

## Project Structure

```
auto-ecole/
├── pom.xml                          # Maven config (Spring Boot 3.2.5)
├── PROGRESS.md                      # This file
├── src/main/java/com/autoecole/
│   ├── GestAutoEcoleApplication.java
│   ├── config/
│   │   ├── SecurityConfig.java      # JWT + role-based security
│   │   ├── CorsConfig.java          # CORS for React dev
│   │   └── DataInitializer.java     # Seed data on startup
│   ├── security/
│   │   ├── JwtTokenProvider.java
│   │   ├── JwtAuthenticationFilter.java
│   │   ├── JwtAuthenticationEntryPoint.java
│   │   ├── CustomUserDetails.java
│   │   └── CustomUserDetailsService.java
│   ├── entity/
│   │   ├── enums/                   # 13 enums
│   │   ├── Utilisateur.java         # Abstract base (JOINED inheritance)
│   │   ├── Employe.java             # Abstract employee
│   │   ├── Moniteur.java
│   │   ├── FormateurCode.java
│   │   ├── Secretaire.java
│   │   ├── Eleve.java
│   │   ├── Compte.java              # Auth account (1:1 with Utilisateur)
│   │   ├── Contrat.java             # PIVOT entity
│   │   ├── Permis.java
│   │   ├── SeanceConduite.java
│   │   ├── SeanceCode.java
│   │   ├── DemandeSeanceConduite.java
│   │   ├── InscriptionSeance.java   # Association: Contrat ↔ SeanceCode
│   │   ├── InscriptionExamenCode.java # Association: Contrat ↔ ExamenCode
│   │   ├── ExamenCode.java
│   │   ├── ExamenConduite.java
│   │   ├── AffectationVehicule.java # Association: Moniteur ↔ Vehicule
│   │   ├── Paiement.java
│   │   ├── Depense.java
│   │   ├── Vehicule.java
│   │   ├── Document.java
│   │   ├── Notification.java
│   │   ├── ConfigurationSeance.java
│   │   ├── AutoEcole.java
│   │   └── RepresentantLegal.java
│   ├── repository/                  # 18 Spring Data JPA repos
│   ├── dto/request/                 # LoginRequest, EmployeRequest, EleveRequest, InscriptionRequest, VehiculeRequest, PaiementRequest
│   ├── dto/response/                # AuthResponse, EmployeResponse, EleveResponse
│   ├── mapper/                      # EmployeMapper, EleveMapper
│   ├── service/
│   │   ├── auth/AuthService.java
│   │   ├── utilisateur/EmployeService.java
│   │   ├── utilisateur/EleveService.java
│   │   └── inscription/InscriptionService.java
│   ├── controller/
│   │   ├── AuthController.java
│   │   ├── EmployeController.java
│   │   ├── EleveController.java
│   │   ├── InscriptionController.java
│   │   ├── ContratController.java
│   │   ├── VehiculeController.java
│   │   ├── PaiementController.java
│   │   ├── PermisController.java
│   │   └── StatsController.java
│   └── exception/
│       ├── GlobalExceptionHandler.java
│       ├── ResourceNotFoundException.java
│       └── BusinessRuleException.java
│
├── Auto-école intelligente web app/ # React frontend
│   ├── package.json                 # Vite + React 18 + Tailwind 4
│   ├── src/
│   │   ├── App.tsx                  # RouterProvider + AuthProvider
│   │   ├── routes.ts                # 6 routes: /, /admin, /secretaire, /moniteur, /formateur, /eleve
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx       # Auth state + login/logout
│   │   ├── services/
│   │   │   ├── api.ts               # Axios instance with JWT interceptor
│   │   │   ├── authService.ts
│   │   │   ├── eleveService.ts      # + inscriptionService
│   │   │   ├── employeService.ts
│   │   │   ├── vehiculeService.ts
│   │   │   ├── paiementService.ts
│   │   │   ├── statsService.ts
│   │   │   ├── permisService.ts
│   │   │   └── contratService.ts
│   │   ├── components/
│   │   │   ├── Login.tsx             # Real auth + quick demo buttons
│   │   │   ├── shared/
│   │   │   │   ├── Header.tsx        # Uses AuthContext for user info
│   │   │   │   ├── Modal.tsx         # Reusable modal wrapper
│   │   │   │   ├── StatCard.tsx
│   │   │   │   └── WeeklySchedule.tsx
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.tsx  # Wired to API ✅
│   │   │   │   ├── AddEleveModal.tsx
│   │   │   │   ├── AddEmployeModal.tsx
│   │   │   │   ├── AddVehiculeModal.tsx
│   │   │   │   └── AddPaiementModal.tsx
│   │   │   ├── secretaire/SecretaireDashboard.tsx  # Mock data ⚠️
│   │   │   ├── moniteur/MoniteurDashboard.tsx      # Mock data ⚠️
│   │   │   ├── formateur/FormateurDashboard.tsx    # Mock data ⚠️
│   │   │   └── eleve/EleveDashboard.tsx            # Mock data ⚠️
│   │   └── data/mockData.ts         # Still used by non-admin dashboards
```

---

## Key Design Decisions

1. **Contrat is the pivot entity** — All sessions, payments, exams link through Contrat, not directly through Eleve
2. **JOINED inheritance** for Utilisateur hierarchy — separate tables for each role
3. **roleOverride on Compte** — allows admin user to be stored as Secretaire entity but return ADMIN role
4. **@JsonIgnore on collections** — prevents infinite recursion when serializing bidirectional JPA relationships
5. **Eager fetch on Vehicule.permis** — needed because vehicles are serialized directly (no DTO layer yet)
6. **H2 in-memory DB for dev** — Oracle config commented out in application.properties, ready to switch
7. **Seed data via CommandLineRunner** — idempotent (checks `permisRepo.count() > 0`)
