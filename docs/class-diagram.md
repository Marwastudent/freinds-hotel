# Diagramme de classes - Freinds Hotel

Ce diagramme represente les principales classes metier de l'application: utilisateur, client, chambre, reservation, paiement, reclamation et tache du personnel.

Le fichier source PlantUML se trouve ici:

```text
docs/class-diagram.puml
```

## Classes principales

- `User`: compte utilisateur de connexion.
- `Role`: role de l'utilisateur, par exemple administrateur, receptionniste ou client.
- `Permission`: droit associe a un role.
- `Client`: informations personnelles du client.
- `Chambre`: chambre geree par l'hotel.
- `Reservation`: reservation d'une chambre par un client.
- `Paiement`: paiement lie a une reservation.
- `Tarif`: prix par type de chambre et periode.
- `Promotion`: reduction disponible pendant une periode.
- `StaffTask`: tache assignee au personnel.
- `Reclamation`: reclamation client ou interne.
- `ActivityLog`: historique des actions effectuees dans le systeme.

## Relations principales

- Un `User` peut avoir plusieurs `Role`.
- Un `Role` peut avoir plusieurs `Permission`.
- Un `User` peut etre lie a un seul `Client`.
- Un `Client` peut effectuer plusieurs `Reservation`.
- Une `Chambre` peut etre concernee par plusieurs `Reservation`.
- Une `Reservation` peut avoir plusieurs `Paiement`.
- Une `Chambre` peut avoir plusieurs `StaffTask`.
- Une `Reclamation` peut concerner un client, une reservation ou une chambre.
