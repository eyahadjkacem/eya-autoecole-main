# Diagrammes de Séquence - Sprint 1 (PlantUML)

Conformément à nos discussions précédentes, voici les codes **PlantUML** pour les 4 diagrammes de séquence du premier sprint. 

### DS 1 : Gérer les comptes et profils des employés (US-01)

```plantuml
@startuml
skinparam style strictuml
skinparam monochrome true
skinparam DefaultFontColor black
actor "admin: Administrateur" as admin
boundary "uiEmp: UIEmploye" as ui
control "ctrlEmp: ControleurEmploye" as ctrl
entity "tousEmployes: Employe" as tous

admin -> ui : saisirDonneesEmploye(login, mdp, infos)
activate ui
ui -> ctrl : creerEmploye(login, mdp, infos)
activate ctrl

' Règle métier : Unicité
ctrl -> ctrl : unique = verifierUnicite(login, infos.cin)
alt unique == false
    ctrl --> ui : afficher("Erreur : Login ou CIN déjà existant")
else else
    ' Succès : Création
    create "compte: Compte" as compte
    ctrl -> compte : compte = creerCompte(login, hacher(mdp), role)
    
    create "emp: Employe" as emp
    ctrl -> emp : emp = creerEmploye(infos, compte)
    ctrl -> tous : ajouter(emp)
    
    ctrl --> ui : afficher("Employé créé avec succès")
end
deactivate ctrl
deactivate ui
@enduml
```

### DS 2 : Inscription et Historique d'un Élève (US-02)

```plantuml
@startuml
skinparam style strictuml
skinparam monochrome true
skinparam DefaultFontColor black
actor "adminSec: Admin/Secrétaire" as act
boundary "uiInsc: UIInscription" as ui
control "ctrlInsc: ControleurInscription" as ctrl
entity "tousEleves: Eleve" as tousE
entity "tousContrats: Contrat" as tousC

act -> ui : saisirInscription(infosEleve, infosContrat, avance)
activate ui
ui -> ctrl : inscrireEleve(infosEleve, infosContrat, avance)
activate ctrl

' Règle métier 1 : Âge légal
ctrl -> ctrl : ageValide = verifierAgeLegal(infosEleve.dateNaissance)
alt ageValide == false
    ctrl --> ui : afficher("Erreur : L'élève n'a pas l'âge légal requis")
else else
    ' Règle métier 2 : Unicité
    ctrl -> ctrl : unique = verifierUnicite(infosEleve.cin, infosEleve.login)
    alt unique == false
        ctrl --> ui : afficher("Erreur : CIN ou Login déjà utilisé")
    else else
        ' Création du dossier
        create "compte: Compte" as compte
        ctrl -> compte : compte = creerCompte(login, hacher(mdp), ELEVE)
        
        create "e: Eleve" as e
        ctrl -> e : e = creerEleve(infosEleve, compte)
        ctrl -> tousE : ajouter(e)
        
        ' Gestion du contrat (Historique ou Nouveau)
        create "c: Contrat" as c
        ctrl -> c : c = creerContrat(e, infosContrat.statut, tarifs)
        ctrl -> tousC : ajouter(c)
        
        ' Règle métier 3 : Gestion de l'avance
        alt avance > 0
            create "p: Paiement" as p
            ctrl -> p : p = enregistrerPaiement(c, avance)
        end
        
        ctrl --> ui : afficher("Inscription finalisée avec succès")
    end
end
deactivate ctrl
deactivate ui
@enduml
```

### DS 3 : Téléversement des documents (US-03)

```plantuml
@startuml
skinparam style strictuml
skinparam monochrome true
skinparam DefaultFontColor black
actor "e: Eleve" as e
boundary "uiDoc: UIDocuments" as ui
control "ctrlDoc: ControleurDocuments" as ctrl
entity "tous: Document" as tous

e -> ui : selectionnerFichier(fichier, typeDoc)
activate ui
ui -> ctrl : televerserDocument(e, fichier, typeDoc)
activate ctrl

' Règle métier 1 : Format
ctrl -> ctrl : formatValide = verifierFormat(fichier)
alt formatValide == false
    ctrl --> ui : afficher("Erreur : Format non supporté (PDF/JPG requis)")
else else
    ' Règle métier 2 : Poids du fichier
    ctrl -> ctrl : tailleValide = verifierTaille(fichier)
    alt tailleValide == false
        ctrl --> ui : afficher("Erreur : Fichier trop lourd (Max 5Mo)")
    else else
        ' Succès : Traitement métier
        ctrl -> ctrl : cheminServeur = sauvegarderSurDisque(fichier)
        
        create "doc: Document" as doc
        ctrl -> doc : doc = creer(typeDoc, EN_ATTENTE, cheminServeur)
        ctrl -> tous : ajouter(doc)
        
        ' Lier le document à l'élève
        ctrl -> e : ajouterDocument(doc)
        
        ctrl --> ui : afficher("Document envoyé avec succès")
    end
end
deactivate ctrl
deactivate ui
@enduml
```

### DS 4 : Validation et vérification des documents (US-04)

```plantuml
@startuml
skinparam style strictuml
skinparam monochrome true
skinparam DefaultFontColor black
actor "adminSec: Admin/Secrétaire" as act
boundary "uiDoc: UIDossier" as ui
control "ctrlDoc: ControleurDocuments" as ctrl
entity "doc: Document" as doc

act -> ui : consulterDocuments(idEleve)
activate ui
ui -> ctrl : getDocumentsEleve(idEleve)
activate ctrl
ctrl --> ui : listeDocuments
deactivate ctrl
ui --> act : afficherDocuments()

act -> ui : traiterDocument(idDoc, decision, motif)
ui -> ctrl : validerOuRefuser(idDoc, decision, motif)
activate ctrl
ctrl -> doc : findById(idDoc)

alt decision == "Valider"
    ctrl -> doc : setStatut(VALIDATED)
    ctrl --> ui : afficher("Document validé")
else decision == "Refuser"
    ' Règle métier : Motif obligatoire pour un refus
    alt motif == null ou vide
        ctrl --> ui : afficher("Erreur : Motif de refus obligatoire")
    else motif renseigné
        ctrl -> doc : setStatut(REJECTED)
        ctrl -> doc : setMotif(motif)
        ctrl --> ui : afficher("Document refusé")
    end
end
deactivate ctrl
deactivate ui
@enduml
```
