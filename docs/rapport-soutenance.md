# Rapport de soutenance - Freinds Hotel

## 1. Introduction

Le projet **Freinds Hotel** est une application web de gestion hoteliere. Elle permet de gerer les chambres, les reservations, les clients, les paiements, le personnel, les taches internes et les reclamations.  

L'application propose aussi une interface publique pour les visiteurs afin de consulter les chambres disponibles, voir leurs details et effectuer une reservation apres inscription ou connexion.

## 2. Contexte du projet

La gestion manuelle d'un hotel peut devenir complexe lorsqu'il faut suivre les chambres disponibles, les reservations, les paiements, les clients et les interventions du personnel.  

Ce projet repond a ce besoin en centralisant les operations principales dans une seule plateforme. Chaque utilisateur accede uniquement aux fonctionnalites correspondant a son role.

## 3. Objectifs du projet

Les objectifs principaux sont:

- Faciliter la consultation des chambres pour les visiteurs.
- Permettre aux clients de reserver une chambre en ligne.
- Gerer les reservations depuis une interface reception.
- Gerer les chambres avec images, prix, capacite, etage, lits et equipements.
- Suivre les paiements et les factures.
- Organiser les taches du personnel.
- Gerer les reclamations clients.
- Fournir un tableau de bord et des rapports pour le suivi de l'activite.

## 4. Acteurs du systeme

Les principaux acteurs sont:

- **Visiteur**: consulte la page d'accueil, les chambres et peut creer un compte.
- **Client**: reserve une chambre, consulte ses reservations, ses factures et gere son profil.
- **Receptionniste**: gere les reservations, les clients, les paiements et les chambres.
- **Administrateur**: gere les chambres, tarifs, promotions, paiements, personnel et rapports.
- **Chef personnel**: assigne les taches, gere les reclamations et suit l'activite du personnel.
- **Technicien**: traite les taches de maintenance.
- **Femme de menage**: traite les taches de nettoyage et met a jour l'etat des chambres.

## 5. Analyse et conception

### 5.1 Diagramme de cas d'utilisation

Le diagramme de cas d'utilisation montre les interactions entre les acteurs et le systeme.  
Il presente les fonctionnalites principales comme l'inscription, la connexion, la consultation des chambres, la reservation, la gestion des chambres, la gestion des paiements et la gestion des taches.

Fichier:

```text
docs/use-case-diagram.puml
```

### 5.2 MCD

Le MCD represente les entites principales du systeme et leurs relations: utilisateur, client, chambre, reservation, paiement, role, permission, reclamation et tache du personnel.

Fichier:

```text
docs/mcd-hotel.puml
```

### 5.3 MLD

Le MLD traduit le MCD sous forme relationnelle. Il contient les tables, les cles primaires et les cles etrangeres.

Fichiers:

```text
docs/mld-hotel.md
docs/mld-hotel.puml
```

### 5.4 Diagramme de classes

Le diagramme de classes presente les classes principales de l'application Laravel: `User`, `Client`, `Chambre`, `Reservation`, `Paiement`, `Role`, `Permission`, `StaffTask`, `Reclamation`, etc.

Fichier:

```text
docs/class-diagram.puml
```

### 5.5 Diagrammes de sequence

Trois diagrammes de sequence ont ete crees:

- Inscription d'un client.
- Connexion d'un utilisateur.
- Ajout d'une reservation.

Fichiers:

```text
docs/sequence-inscription.puml
docs/sequence-connexion.puml
docs/sequence-ajouter-reservation.puml
```

## 6. Architecture technique

Le projet utilise une architecture client-serveur.

### Frontend

Le frontend est developpe avec:

- **React.js** pour l'interface utilisateur.
- **Bootstrap** pour la mise en page et le style.
- **Axios** pour communiquer avec l'API backend.
- **React Router** pour la navigation.

Le frontend contient plusieurs pages:

- Page d'accueil visiteur.
- Page de connexion et inscription.
- Espace client.
- Interfaces de gestion pour les roles internes.

### Backend

Le backend est developpe avec:

- **Laravel** pour l'API REST.
- **Sanctum** pour l'authentification par token.
- **MySQL** pour la base de donnees.

Le backend expose des routes API pour:

- Authentification.
- Gestion des chambres.
- Gestion des reservations.
- Gestion des clients.
- Gestion des paiements.
- Gestion des reclamations.
- Gestion des taches du personnel.
- Tableau de bord et rapports.

## 7. Fonctionnalites realisees

### 7.1 Page visiteur

La page visiteur affiche:

- Une presentation de l'hotel.
- Les chambres ajoutees par l'administrateur.
- Les images des chambres.
- Les details: type, prix, capacite, lits, etage, vue et equipements.
- Un bouton pour reserver une chambre.

### 7.2 Authentification

L'utilisateur peut:

- Creer un compte.
- Se connecter.
- Se deconnecter.
- Acceder a une interface selon son role.

### 7.3 Espace client

Le client peut:

- Consulter les chambres.
- Choisir une chambre.
- Faire une reservation.
- Consulter ses reservations.
- Annuler une reservation.
- Consulter ses factures.
- Modifier son profil.

### 7.4 Gestion des chambres

L'administrateur ou le receptionniste peut:

- Ajouter une chambre.
- Ajouter une image.
- Modifier les informations d'une chambre.
- Supprimer une chambre.
- Changer le statut de la chambre.

### 7.5 Gestion des reservations

Le receptionniste peut:

- Consulter les reservations.
- Creer une reservation.
- Confirmer une reservation.
- Effectuer le check-in.
- Effectuer le check-out.
- Annuler une reservation.

### 7.6 Gestion des paiements

Le systeme permet:

- D'enregistrer un paiement.
- De suivre son statut.
- De generer une facture.

### 7.7 Gestion du personnel et des taches

Le chef personnel peut:

- Assigner des taches.
- Suivre les taches de menage ou de maintenance.
- Consulter l'activite du personnel.

Le technicien et la femme de menage peuvent:

- Consulter leurs taches.
- Mettre a jour l'etat d'une tache.
- Mettre a jour l'etat d'une chambre.

### 7.8 Gestion des reclamations

Le systeme permet:

- De creer une reclamation.
- D'affecter une reclamation a un utilisateur.
- De suivre son statut et sa priorite.

## 8. Base de donnees

Les tables principales sont:

- `users`
- `roles`
- `permissions`
- `clients`
- `chambres`
- `reservations`
- `paiements`
- `tarifs`
- `promotions`
- `staff_tasks`
- `reclamations`
- `activity_logs`

Les relations importantes sont:

- Un utilisateur peut avoir plusieurs roles.
- Un role peut avoir plusieurs permissions.
- Un client peut effectuer plusieurs reservations.
- Une chambre peut etre reservee plusieurs fois.
- Une reservation peut avoir plusieurs paiements.
- Une chambre peut avoir plusieurs taches.
- Une reclamation peut concerner un client, une chambre ou une reservation.

## 9. Securite

La securite est assuree par:

- L'authentification avec Laravel Sanctum.
- La protection des routes API par token.
- La gestion des roles.
- La separation des interfaces selon le profil utilisateur.
- La validation des donnees cote backend.

## 10. Tests et validation

Les tests effectues concernent:

- L'affichage de la page visiteur.
- La recuperation des chambres ajoutees par l'administrateur.
- La connexion entre React et Laravel.
- La correction CORS pour autoriser le frontend.
- La compilation du frontend avec `npm run build`.
- La verification des endpoints API.

Commande de verification frontend:

```powershell
cd frontend
npm run build
```

Commande de lancement backend:

```powershell
cd backend
php artisan serve --host=127.0.0.1 --port=8000
```

Commande de lancement frontend:

```powershell
cd frontend
npm start
```

## 11. Difficultes rencontrees

Pendant la realisation, plusieurs difficultes ont ete traitees:

- Probleme CORS entre le frontend React et le backend Laravel.
- Affichage des chambres ajoutees par l'administrateur dans la page visiteur.
- Gestion des images uploadées pour les chambres.
- Organisation des roles et des autorisations.
- Liaison entre le choix d'une chambre et le formulaire de reservation.

## 12. Ameliorations possibles

Les ameliorations futures possibles sont:

- Ajouter un systeme de paiement en ligne.
- Ajouter un calendrier visuel des disponibilites.
- Ajouter des emails de confirmation de reservation.
- Ajouter une recherche avancee par prix, type, capacite et vue.
- Ajouter une interface mobile plus avancee.
- Ajouter des statistiques plus detaillees pour l'administrateur.

## 13. Conclusion

Le projet **Freinds Hotel** permet de digitaliser la gestion d'un hotel en centralisant les operations principales: chambres, reservations, clients, paiements, personnel et reclamations.

L'application facilite le travail du personnel interne et offre aux visiteurs une experience simple pour consulter les chambres et reserver.  

Ce projet montre l'utilisation d'une architecture moderne basee sur React pour le frontend et Laravel pour le backend, avec une base de donnees relationnelle bien structuree.

## 14. Technologies utilisees

- React.js
- Laravel
- MySQL
- Bootstrap
- Axios
- Laravel Sanctum
- PlantUML
- Git

## 15. Annexes

Diagrammes disponibles:

```text
docs/use-case-diagram.puml
docs/mcd-hotel.puml
docs/mld-hotel.puml
docs/class-diagram.puml
docs/sequence-inscription.puml
docs/sequence-connexion.puml
docs/sequence-ajouter-reservation.puml
```
