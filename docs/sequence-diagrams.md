# Diagrammes de sequence - Freinds Hotel

Ce dossier contient trois diagrammes de sequence principaux.

## 1. Inscription

Fichier:

```text
docs/sequence-inscription.puml
```

Ce diagramme montre le parcours d'un visiteur qui cree un compte client: saisie du formulaire, validation, creation de l'utilisateur, creation du profil client, association du role client et generation du token.

## 2. Connexion

Fichier:

```text
docs/sequence-connexion.puml
```

Ce diagramme montre le parcours de connexion: saisie des identifiants, verification de l'utilisateur, verification du mot de passe, chargement des roles et redirection selon le role.

## 3. Ajouter une reservation

Fichier:

```text
docs/sequence-ajouter-reservation.puml
```

Ce diagramme montre le parcours d'un client qui ajoute une reservation: choix d'une chambre, validation des dates, verification de disponibilite, calcul du montant et creation de la reservation.
