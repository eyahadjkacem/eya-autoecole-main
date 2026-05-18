\subsection{Développement du Sprint 1}
Ce premier sprint constitue la fondation technique et fonctionnelle de notre application. Son objectif principal est de mettre en place le socle de sécurité (authentification et autorisations) ainsi que la gestion centralisée des identités et des profils des différents acteurs de l'auto-école.

\subsubsection{User stories}

Dans ce qui suit, nous détaillons les scénarios de test (Behavior-Driven Development) pour chacune des quatre User Stories de notre premier sprint. Chaque action sur l'interface de notre application est décrite selon le format \textit{Given-When-Then}.

Le Tableau 4.1 décrit les actions exclusives de l'administrateur pour la gestion globale des employés (Création du compte de connexion + Initialisation du profil).

\begin{table}[H]
    \centering
    \renewcommand{\arraystretch}{1.5}
    \begin{tabular}{|p{4.5cm}|p{6cm}|p{4.5cm}|}
        \hline
        \textbf{Given (conditions)} & \textbf{When (actions)} & \textbf{Then (résultat attendu)} \\
        \hline
        En tant qu'administrateur & sur le tableau de bord, je veux cliquer sur le bouton "Ajouter un employé" & Pour afficher le formulaire combiné (Compte + Profil employé). \\
        \hline
        En tant qu'administrateur & je veux saisir les accès (login, mot de passe) ET les infos du profil (nom, rôle...) & Pour créer l'accès au système avec les bons privilèges tout en initialisant le profil. \\
        \hline
        En tant qu'administrateur & je veux cliquer sur le bouton de sauvegarde & Pour enregistrer l'employé en base, lui permettre de s'authentifier, et lui envoyer une notification par e-mail avec ses accès. \\
        \hline
        En tant qu'administrateur & dans la liste, je veux cliquer sur "Désactiver" ou "Réactiver" à côté d'un employé & Pour révoquer ou restaurer immédiatement l'accès de cet employé au système. \\
        \hline
    \end{tabular}
    \caption{User story 1 : Gérer les comptes et profils des employés (US-01)}
    \label{tab:us_01}
\end{table}

\vspace{0.5cm}
Le Tableau 4.2 décrit la gestion complète des élèves (Création du compte de connexion + Initialisation du dossier physique) par l'administration ou le secrétariat. Ce processus prend en charge l'intégration des anciens élèves via un historique détaillé.

\begin{table}[H]
    \centering
    \renewcommand{\arraystretch}{1.5}
    \begin{tabular}{|p{4.5cm}|p{6cm}|p{4.5cm}|}
        \hline
        \textbf{Given (conditions)} & \textbf{When (actions)} & \textbf{Then (résultat attendu)} \\
        \hline
        En tant que secrétaire ou administrateur & dans la section Élèves, je veux choisir "Nouvel Élève" ou "Déjà Inscrit (Historique)" & Pour ouvrir le formulaire de création adapté au contexte du candidat. \\
        \hline
        En tant que secrétaire ou administrateur & je veux inscrire un "Nouvel Élève" (non existant en base) en saisissant ses données personnelles, ses accès et le permis choisi & Pour créer son compte, générer automatiquement son premier contrat de formation lié à ce permis spécifique, et lui envoyer un e-mail avec ses accès. \\
        \hline
        En tant que secrétaire ou administrateur & je veux enregistrer un élève "Déjà Inscrit" (Historique) en fournissant ses informations passées (Statut du contrat) et saisir son \textbf{Solde Initial} & Pour importer l'historique de l'élève (avant l'achat du logiciel), initialiser son contrat à l'étape exacte et tracer son passif financier grâce aux nouveaux champs de saisie. \\
        \hline
        En tant que secrétaire ou administrateur & dans la liste, je veux cliquer sur le bouton "Désactiver" ou "Archiver" d'un élève & Pour bloquer la connexion de l'élève et masquer son dossier de la vue active. \\
        \hline
    \end{tabular}
    \caption{User story 2 : Gérer les comptes, l'historique et les profils des élèves (US-02)}
    \label{tab:us_02}
\end{table}


\vspace{0.5cm}
Le Tableau 4.3 décrit le processus d'envoi des fichiers légaux directement depuis l'espace personnel de l'élève.

\begin{table}[H]
    \centering
    \renewcommand{\arraystretch}{1.5}
    \begin{tabular}{|p{4.5cm}|p{6cm}|p{4.5cm}|}
        \hline
        \textbf{Given (conditions)} & \textbf{When (actions)} & \textbf{Then (résultat attendu)} \\
        \hline
        En tant qu'élève & sur mon espace personnel, je veux accéder à l'onglet "Mes documents" & Pour afficher l'interface de gestion de mon dossier légal. \\
        \hline
        En tant qu'élève & je veux sélectionner mes fichiers (CIN, certificat médical, photo d'identité, permis B si existant) et cliquer sur "Envoyer" & Pour téléverser l'ensemble des fichiers requis sur le serveur de manière sécurisée. \\
        \hline
        En tant qu'élève & je veux consulter le tableau de mes documents téléversés & Pour vérifier que leur statut est bien passé à "En attente". \\
        \hline
    \end{tabular}
    \caption{User story 3 : Téléverser les documents justificatifs (US-03)}
    \label{tab:us_03}
\end{table}

\vspace{0.5cm}
Le Tableau 4.4 décrit le traitement et la vérification des documents par le secrétariat ou l'administration afin de rendre le dossier conforme.

\begin{table}[H]
    \centering
    \renewcommand{\arraystretch}{1.5}
    \begin{tabular}{|p{4.5cm}|p{6cm}|p{4.5cm}|}
        \hline
        \textbf{Given (conditions)} & \textbf{When (actions)} & \textbf{Then (résultat attendu)} \\
        \hline
        En tant que secrétaire ou administrateur & sur le dossier d'un élève, je veux cliquer sur "Voir les documents" & Pour afficher les fichiers justificatifs téléversés par l'élève. \\
        \hline
        En tant que secrétaire ou administrateur & je veux cliquer sur le bouton "Valider" à côté des documents (CIN, certificat, photo, permis B) & Pour approuver légalement les documents et rendre le dossier conforme. \\
        \hline
        En tant que secrétaire ou administrateur & je veux cliquer sur le bouton "Refuser" et remplir le champ "Motif" & Pour rejeter un document invalide et forcer l'élève à le renvoyer. \\
        \hline
    \end{tabular}
    \caption{User story 4 : Consulter et valider les documents (US-04)}
    \label{tab:us_04}
\end{table}


\subsubsection{Modélisation}
Avant d'entamer la phase de codage, nous avons modélisé les processus métiers et la structure des données relatifs à ce sprint à l'aide du langage UML.
 

\paragraph{Diagramme de classes}
Pour structurer notre base de données relationnelle, nous avons conçu un diagramme de classes mettant en évidence l'héritage entre la classe mère \texttt{Compte} et ses classes filles (\texttt{Employe}, \texttt{Eleve}), ainsi que la liaison avec l'entité \texttt{Document}.

% ---> INSEREZ VOTRE DIAGRAMME DE CLASSES ICI
\begin{figure}[H]
    \centering
    \includegraphics[width=1.05\textwidth]{sprint1_classes.png}
    \caption{Diagramme de classes du Sprint 1}
    \label{fig:sprint1_classes}
\end{figure}

\paragraph{Diagrammes de séquence}
Pour illustrer les interactions dynamiques entre les différents composants de notre architecture (l'acteur, l'interface client, le contrôleur métier et la base de données), nous avons modélisé les diagrammes de séquence pour les processus métiers les plus complexes de ce sprint.

\subparagraph{Gestion des employés (US-01)}
L'administrateur est en charge de la création des comptes employés. Le diagramme de séquence ci-dessous montre comment le système effectue une vérification rigoureuse d'unicité (Login, CIN) avant de créer conjointement le compte d'authentification sécurisé et le profil de l'employé en base de données.

\begin{figure}[H]
    \centering
    \includegraphics[width=1.15\textwidth]{sprint1_seq_employe.png}
    \caption{Diagramme de séquence : Gestion des employés (US-01)}
    \label{fig:seq_employe}
\end{figure}

\subparagraph{Inscription et Historique d'un Élève (US-02)}
Ce processus central a été conçu pour unifier la création du compte, du dossier de l'élève et de son contrat de formation. Le diagramme suivant intègre de nombreuses règles métiers : la vérification de l'âge légal, l'initialisation dynamique du statut du contrat (indispensable pour l'import de l'historique des anciens élèves), ainsi que la génération conditionnelle et automatique d'un paiement en cas d'avance financière.

\begin{figure}[H]
    \centering
    \includegraphics[width=1.16\textwidth]{sprint1_seq_inscription.png}
    \caption{Diagramme de séquence : Inscription d'un élève avec gestion de l'historique (US-02)}
    \label{fig:seq_inscription}
\end{figure}

\subparagraph{Téléversement des documents (US-03)}
Afin de dématérialiser les dossiers d'inscription, l'élève peut téléverser ses documents justificatifs depuis son espace personnel. Ce processus n'est pas un simple "upload" : le contrôleur métier applique des règles de sécurité strictes en vérifiant en temps réel le format (PDF ou image) et la taille du fichier avant de procéder à son stockage physique.

\begin{figure}[H]
    \centering
    \includegraphics[width=1.15\textwidth]{sprint1_seq_upload.png}
    \caption{Diagramme de séquence : Téléversement des documents par l'élève (US-03)}
    \label{fig:seq_upload}
\end{figure}

\subparagraph{Validation et vérification des documents (US-04)}
La secrétaire ou l'administrateur prend le relais pour traiter les pièces justificatives. Le système a été programmé pour exiger obligatoirement la saisie d'un motif clair si la décision prise par l'administration est de rejeter un document. Cela garantit une bonne communication avec l'élève.

\begin{figure}[H]
    \centering
    \includegraphics[width=1.15\textwidth]{sprint1_seq_validation.png}
    \caption{Diagramme de séquence : Vérification et validation des documents (US-04)}
    \label{fig:seq_validation}
\end{figure}

\subsubsection{Implémentation}
Dans cette phase de réalisation, nous présentons les interfaces graphiques développées durant le premier sprint. Celles-ci ont été conçues avec le framework React et la bibliothèque Tailwind CSS afin d'offrir une expérience utilisateur (UX) moderne, réactive (adaptable sur mobile et PC) et ergonomique.

\paragraph{Interface d'authentification}

\begin{figure}[H]
    \centering
    \includegraphics[width=\textwidth]{capture_login.png}
    \caption{Interface d'authentification sécurisée}
    \label{fig:capture_login}
\end{figure}

La page de connexion est le point d'entrée unique et sécurisé du système. Elle permet d'identifier l'utilisateur grâce à ses identifiants et de le rediriger vers le tableau de bord correspondant à son rôle (Administrateur, Secrétaire, Moniteur, Formateur ou Élève) après validation du token JWT par le serveur.

\paragraph{Tableau de bord Administrateur - Gestion des employés}

\begin{figure}[H]
    \centering
    \includegraphics[width=\textwidth]{capture_employes.png}
    \caption{Interface de gestion globale des employés}
    \label{fig:capture_employes}
\end{figure}

Cette interface (Figure \ref{fig:capture_employes}) centralise la gestion du personnel. Elle se présente sous forme de grille de données permettant à l'administrateur de consulter la liste des employés, de filtrer les résultats, de bloquer ou débloquer des accès en un clic, et d'ouvrir un formulaire modal pour l'ajout rapide d'un nouveau membre.

\paragraph{Formulaire d'inscription et de gestion d'historique (Élèves)}

\begin{figure}[H]
    \centering
    \includegraphics[width=\textwidth]{capture_inscription.png}
    \caption{Formulaire adaptatif d'inscription d'un élève}
    \label{fig:capture_inscription}
\end{figure}

Ce composant (Figure \ref{fig:capture_inscription}) est le cœur de la scolarité. L'interface a été intelligemment divisée pour gérer deux processus : l'inscription classique d'un nouveau candidat, et l'intégration de l'historique d'un élève existant. Dans ce second cas, l'interface affiche des champs supplémentaires essentiels mis en place pour saisir le solde initial de départ et le statut actuel du contrat (ex: "Code réussi"). Ces nouveaux inputs permettent de reprendre facilement l'activité d'une auto-école existante avant l'achat du logiciel.

\paragraph{Espace Élève - Gestion du dossier administratif}

\begin{figure}[H]
    \centering
    \includegraphics[width=\textwidth]{capture_upload_eleve.png}
    \caption{Interface de téléversement des documents depuis l'espace élève}
    \label{fig:capture_upload_eleve}
\end{figure}

Totalement repensé pour responsabiliser le candidat, l'espace élève propose un onglet dédié au dossier légal (Figure \ref{fig:capture_upload_eleve}). L'interface informe l'élève de l'état de son dossier (Complet, Incomplet, En attente) et offre une zone de glisser-déposer intuitive pour téléverser ses fichiers justificatifs (CIN, certificat médical, etc.).

\paragraph{Validation des pièces justificatives par le secrétariat}

\begin{figure}[H]
    \centering
    \includegraphics[width=\textwidth]{capture_validation_docs.png}
    \caption{Interface de traitement et validation des documents par l'administration}
    \label{fig:capture_validation_docs}
\end{figure}

Côté administration (Figure \ref{fig:capture_validation_docs}), le personnel dispose d'une vue synthétique sur les documents envoyés par les élèves. L'interface permet de visualiser la pièce jointe d'un simple clic et propose des boutons d'action rapide pour "Valider" ou "Refuser" le document. En cas de refus, une fenêtre conditionnelle exige la saisie d'un motif explicatif.


\subsubsection{Test}
La validation des fonctionnalités développées lors de ce premier sprint s'est déroulée en deux phases afin d'assurer la robustesse totale de notre socle applicatif.

\paragraph{Validation de l'API (Backend via Swagger)}
N'utilisant pas Postman, nous nous sommes appuyés exclusivement sur l'interface interactive générée par \textbf{Swagger (OpenAPI)}. Nous avons testé unitairement tous nos \textit{endpoints} REST (Authentification, CRUD Utilisateurs). Nous avons rigoureusement vérifié que les requêtes dépourvues de token valide renvoyaient une erreur \texttt{401 Unauthorized}, et que les tentatives d'accès hors-privilèges renvoyaient \texttt{403 Forbidden}.

% ---> INSEREZ UNE CAPTURE D'ECRAN DE SWAGGER ICI (ex: exécution d'une requête d'auth)
\begin{figure}[H]
    \centering
    \includegraphics[width=0.9\textwidth]{images/sprint1_swagger.png}
    \caption{Validation des points de terminaison d'authentification via Swagger}
    \label{fig:sprint1_swagger}
\end{figure}

\paragraph{Validation Fonctionnelle (Frontend)}
Des tests manuels approfondis ont été réalisés directement depuis l'interface web React :
\begin{itemize}
    \item \textbf{Routage protégé :} Vérification du blocage des routes côté client (par exemple, la redirection forcée vers la page de connexion si un élève tente d'accéder manuellement à l'URL \texttt{/admin}).
    \item \textbf{Validation des formulaires :} Apparition correcte des messages d'erreur en cas de saisie invalide (champs obligatoires manquants, format email incorrect).
    \item \textbf{Persistance de session :} Vérification de la conservation des données de l'utilisateur et du menu de navigation après un rafraîchissement complet du navigateur (F5).
\end{itemize}

\subsection{Développement du Sprint 2}
Ce deuxième sprint se concentre sur la préparation logistique de l'auto-école et la contractualisation avec les élèves. L'objectif est de mettre en place le paramétrage métier, la gestion du parc automobile, la création des contrats de formation et la gestion financière (paiements et soldes).

\subsubsection{User stories}
Dans la continuité du premier sprint, nous détaillons les scénarios BDD (Behavior-Driven Development) pour les quatre fonctionnalités clés de ce sprint.

Le Tableau 4.5 décrit le paramétrage initial nécessaire au bon fonctionnement financier et temporel du système.
\begin{table}[H]
    \centering
    \renewcommand{\arraystretch}{1.5}
    \begin{tabular}{|p{4.5cm}|p{6cm}|p{4.5cm}|}
        \hline
        \textbf{Given (conditions)} & \textbf{When (actions)} & \textbf{Then (résultat attendu)} \\
        \hline
        En tant qu'administrateur & je veux accéder à l'interface "Configuration" & Pour visualiser les paramètres actuels de l'auto-école. \\
        \hline
        En tant qu'administrateur & je veux modifier les tarifs de base (Code, Conduite), les durées standards des séances ainsi que les \textbf{tarifs d'examen code et conduite} & Pour mettre à jour l'ensemble de la base de calcul utilisée par défaut pour les futurs contrats. \\
        \hline
    \end{tabular}
    \caption{User story 5 : Paramétrer les règles générales (US-05)}
    \label{tab:us_05}
\end{table}

\vspace{0.5cm}
Le Tableau 4.6 décrit la gestion physique des véhicules, indispensable avant de pouvoir planifier des examens ou associer des moniteurs.
\begin{table}[H]
    \centering
    \renewcommand{\arraystretch}{1.5}
    \begin{tabular}{|p{4.5cm}|p{6cm}|p{4.5cm}|}
        \hline
        \textbf{Given (conditions)} & \textbf{When (actions)} & \textbf{Then (résultat attendu)} \\
        \hline
        En tant qu'administrateur & sur l'onglet "Véhicules", je veux ajouter une nouvelle voiture en saisissant son immatriculation, marque et date de visite technique & Pour l'enregistrer dans le parc avec le statut DISPONIBLE. \\
        \hline
        En tant qu'administrateur & je veux modifier les informations d'un véhicule (kilométrage) ou son statut & Pour maintenir la flotte à jour et anticiper les maintenances. \\
        \hline
    \end{tabular}
    \caption{User story 6 : Gérer la flotte automobile (US-06)}
    \label{tab:us_06}
\end{table}

\vspace{0.5cm}
Le Tableau 4.7 décrit le processus de contractualisation qui lie l'élève à l'auto-école financièrement et pédagogiquement.
\begin{table}[H]
    \centering
    \renewcommand{\arraystretch}{1.5}
    \begin{tabular}{|p{4.5cm}|p{6cm}|p{4.5cm}|}
        \hline
        \textbf{Given (conditions)} & \textbf{When (actions)} & \textbf{Then (résultat attendu)} \\
        \hline
        En tant que secrétaire/admin & sur le dossier d'un élève valide, je veux créer un nouveau contrat & Pour lier l'élève à une nouvelle catégorie de permis (B, A, C...). \\
        \hline
        En tant que secrétaire/admin & je veux définir des tarifs personnalisés et sélectionner le moniteur ainsi que le formateur code & Pour initialiser le suivi financier et affecter l'équipe pédagogique responsable de cette formation. \\
        \hline
    \end{tabular}
    \caption{User story 7 : Créer un contrat de formation pour un élève existant déjà dans le système (US-07)}
    \label{tab:us_07}
\end{table}

\vspace{0.5cm}
Le Tableau 4.8 décrit la gestion des flux d'argent entrants et la facturation.
\begin{table}[H]
    \centering
    \renewcommand{\arraystretch}{1.5}
    \begin{tabular}{|p{4.5cm}|p{6cm}|p{4.5cm}|}
        \hline
        \textbf{Given (conditions)} & \textbf{When (actions)} & \textbf{Then (résultat attendu)} \\
        \hline
        En tant que secrétaire/admin & dans l'onglet Finance, je veux saisir un paiement pour un contrat donné & Pour enregistrer l'encaissement et déduire ce montant de la dette de l'élève. \\
        \hline
        En tant que secrétaire/admin & je veux consulter le profil financier de l'élève & Pour voir le solde dynamique mis à jour en temps réel. \\
        \hline
        En tant que secrétaire/admin & je veux cliquer sur "Générer Relevé" & Pour télécharger un PDF officiel récapitulant les paiements et le solde. \\
        \hline
    \end{tabular}
    \caption{User story 8 : Gestion des paiements et solde (US-08)}
    \label{tab:us_08}
\end{table}

\subsubsection{Modélisation}
Afin de bien comprendre la logique d'implémentation de ces fonctionnalités de back-office et de facturation, nous avons élaboré des diagrammes de séquence illustrant les processus clés de ce sprint.

\paragraph{Diagrammes de séquence}

\subparagraph{Gestion de la flotte automobile (US-06)}

\begin{figure}[H]
    \centering
    \includegraphics[width=\textwidth]{sprint2_seq_vehicule.png}
    \caption{Diagramme de séquence : Ajout d'un véhicule (US-06)}
    \label{fig:seq_vehicule}
\end{figure}

Le diagramme précédent illustre l'ajout d'un véhicule dans le parc automobile. Lors de cette opération, le système effectue une vérification stricte sur l'unicité de la plaque d'immatriculation en base de données. Si la plaque existe déjà, le processus est bloqué pour éviter les doublons administratifs dans la flotte, sinon le véhicule est enregistré avec le statut "DISPONIBLE".

\subparagraph{Création d'un contrat de formation (US-07)}

\begin{figure}[H]
    \centering
    \includegraphics[width=\textwidth]{sprint2_seq_contrat.png}
    \caption{Diagramme de séquence : Création de contrat (US-07)}
    \label{fig:seq_contrat}
\end{figure}

Ce diagramme détaille la création du dossier d'apprentissage. Lors de la soumission, le système applique deux règles métiers strictes : 
1. Il vérifie que l'élève ne possède aucun contrat avec le statut "EN\_FORMATION". Un élève ne peut avoir qu'un seul contrat actif à la fois.
2. Il initialise automatiquement la dette de l'élève en calculant le montant total dû à partir des tarifs de base saisis. 

Si la vérification réussit, le contrat est sauvegardé, liant formellement l'élève à son moniteur, et son statut initial est fixé à "EN\_FORMATION".

\subparagraph{Enregistrement d'un paiement (US-08)}

\begin{figure}[H]
    \centering
    \includegraphics[width=\textwidth]{sprint2_seq_paiement.png}
    \caption{Diagramme de séquence : Enregistrement d'un paiement (US-08)}
    \label{fig:seq_paiement}
\end{figure}

L'enregistrement d'un encaissement impacte directement le contrat de l'élève. Le diagramme met en évidence les règles suivantes : le contrôleur vérifie si le montant du paiement dépasse le solde dû (créant un solde créditeur). Il génère ensuite systématiquement un numéro de reçu unique pour la traçabilité de la transaction, puis met à jour la base de données en recalculant le solde final de l'élève en temps réel.

\subsubsection{Implémentation}
Durant cette phase, nous avons développé les interfaces back-office en React permettant la saisie rapide et le suivi visuel des données de gestion.

\paragraph{Interface de gestion du parc automobile}
\begin{figure}[H]
    \centering
    \includegraphics[width=\textwidth]{capture_vehicules.png}
    \caption{Interface d'administration de la flotte automobile}
    \label{fig:capture_vehicules}
\end{figure}
Cette interface (Figure \ref{fig:capture_vehicules}) permet de gérer le cycle de vie des voitures. Elle met en évidence (via des badges de couleur) le statut du véhicule (Disponible, Hors Service, En Maintenance) et alerte visuellement si l'échéance de la visite technique approche ou est dépassée.

\paragraph{Tableau de bord financier (Encaissements)}
\begin{figure}[H]
    \centering
    \includegraphics[width=\textwidth]{capture_finance.png}
    \caption{Interface de gestion des paiements et affichage du solde dynamique}
    \label{fig:capture_finance}
\end{figure}
L'interface de facturation (Figure \ref{fig:capture_finance}) offre à la secrétaire une vue immédiate sur la situation comptable de chaque élève. Un indicateur visuel de couleur (rouge ou vert) affiche clairement si l'élève est débiteur (en dette) ou créditeur. La saisie d'un nouveau paiement met à jour instantanément cet indicateur de manière réactive sans avoir à recharger la page.

\subsubsection{Test}
La criticité de ce sprint (notamment la manipulation de données financières et de contrats légaux) a exigé des tests métiers rigoureux, réalisés via Swagger pour le Backend et manuellement sur le Frontend.

\paragraph{Test de l'intégrité transactionnelle}
Lors de l'enregistrement d'un paiement, nous avons vérifié le bon comportement de l'annotation \texttt{@Transactional} de Spring Boot. Nous avons pu confirmer qu'en cas d'erreur inattendue lors de la sauvegarde (par exemple, problème de génération du numéro de reçu), l'enregistrement de l'encaissement est totalement annulé (rollback), empêchant ainsi de créer des soldes incohérents en base de données.

\paragraph{Validation des règles métiers restrictives}
Nous avons soumis nos formulaires Frontend et notre API Backend à plusieurs scénarios de blocage volontaire : 
\begin{itemize}
    \item Impossibilité de créer un contrat en y associant un moniteur inactif ou suspendu.
    \item Rejet automatique par le serveur (Erreur \texttt{400 Bad Request}) si le montant du paiement saisi est négatif ou égal à zéro.
    \item Contrôle strict des dates : la date de prochaine visite technique d'un véhicule saisie dans le formulaire doit obligatoirement être dans le futur, sans quoi le système bloque la création ou la modification.
\end{itemize}
