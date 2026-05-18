# Diagrammes de Séquence - Sprint 2 (PlantUML)

Voici les codes PlantUML correspondants aux 3 figures du Sprint 2.

### DS 5 : Ajout d'un véhicule (US-06)
(Figure `sprint2_seq_vehicule.png`)

```plantuml
@startuml
skinparam style strictuml
skinparam monochrome true
skinparam DefaultFontColor black
actor "admin: Administrateur" as admin
boundary "uiVeh: UIVehicule" as ui
control "ctrlVeh: ControleurVehicule" as ctrl
entity "tousVehicules: Vehicule" as tous

admin -> ui : ajouterVehicule(immatriculation, marque, dateVisite)
activate ui
ui -> ctrl : creerVehicule(immatriculation, marque, dateVisite)
activate ctrl

' Règle métier : Unicité de la plaque
ctrl -> ctrl : unique = verifierUnicite(immatriculation)
alt unique == false
    ctrl --> ui : afficher("Erreur : Ce véhicule est déjà enregistré dans le parc")
else unique == true
    ' Succès : Création
    create "veh: Vehicule" as veh
    ctrl -> veh : veh = creerVehicule(immatriculation, marque, dateVisite, DISPONIBLE)
    ctrl -> tous : ajouter(veh)
    
    ctrl --> ui : afficher("Véhicule ajouté avec succès")
end
deactivate ctrl
deactivate ui
@enduml
```

### DS 6 : Création d'un contrat de formation (US-07)
(Figure `sprint2_seq_contrat.png`)

```plantuml
@startuml
skinparam style strictuml
skinparam monochrome true
skinparam DefaultFontColor black
actor "sec: Secrétaire/Admin" as sec
boundary "uiContrat: UIContrat" as ui
control "ctrlContrat: ControleurContrat" as ctrl
entity "eleve: Eleve" as eleve
entity "tousContrats: Contrat" as tous

sec -> ui : creerContrat(idEleve, idPermis, idMoniteur, tarifs)
activate ui
ui -> ctrl : validerEtCreerContrat(idEleve, idPermis, idMoniteur, tarifs)
activate ctrl

' Règle métier : 1 seul contrat actif autorisé
ctrl -> eleve : liste = getContratsActifs()
alt liste n'est pas vide
    ctrl --> ui : afficher("Erreur : L'élève possède déjà un contrat en cours")
else liste vide
    create "contrat: Contrat" as contrat
    ctrl -> contrat : contrat = initialiser(idEleve, idPermis, idMoniteur, tarifs, EN_FORMATION)
    ctrl -> tous : ajouter(contrat)
    
    ' Lier à l'élève
    ctrl -> eleve : ajouterContrat(contrat)
    
    ctrl --> ui : afficher("Contrat généré avec succès")
end
deactivate ctrl
deactivate ui
@enduml
```

### DS 7 : Enregistrement d'un paiement (US-08)
(Figure `sprint2_seq_paiement.png`)

```plantuml
@startuml
skinparam style strictuml
skinparam monochrome true
skinparam DefaultFontColor black
actor "sec: Secrétaire" as sec
boundary "uiFinance: UIFinance" as ui
control "ctrlFinance: ControleurFinance" as ctrl
entity "contrat: Contrat" as contrat
entity "tousPaiements: Paiement" as tous

sec -> ui : saisirPaiement(idContrat, montant, methode)
activate ui
ui -> ctrl : enregistrerPaiement(idContrat, montant, methode)
activate ctrl

ctrl -> contrat : soldeActuel = getSolde()

' Vérification d'anomalie financière
alt montant > soldeActuel
    ctrl --> ui : avertissement("Le paiement dépasse la dette. Le solde deviendra créditeur.")
end

' Traitement métier
ctrl -> ctrl : numReçu = genererNumeroReçuUnique()

create "paiement: Paiement" as paiement
ctrl -> paiement : paiement = creerPaiement(idContrat, montant, methode, numReçu)
ctrl -> tous : ajouter(paiement)

' Mise à jour du solde en temps réel
ctrl -> contrat : recalculerSolde(montant)
ctrl --> ui : afficher("Paiement validé, reçu n° XXXXX généré")

deactivate ctrl
deactivate ui
@enduml
```
