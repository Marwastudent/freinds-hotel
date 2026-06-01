# Diagramme de cas d'utilisation - Freinds Hotel

Ce diagramme represente les principaux acteurs et cas d'utilisation de l'application de gestion hoteliere.

```plantuml
@startuml
left to right direction
skinparam packageStyle rectangle
skinparam actorStyle awesome

actor "Visiteur" as Visiteur
actor "Client" as Client
actor "Receptionniste" as Receptionniste
actor "Administrateur" as Admin
actor "Chef personnel" as Chef
actor "Technicien" as Technicien
actor "Femme de menage" as Menage

rectangle "Systeme de gestion hotelier" {
  usecase "Consulter la page d'accueil" as UC_Home
  usecase "Consulter les chambres" as UC_ViewRooms
  usecase "S'inscrire" as UC_Register
  usecase "Se connecter" as UC_Login
  usecase "Creer une reservation" as UC_CreateReservation
  usecase "Gerer son profil" as UC_Profile
  usecase "Consulter ses reservations" as UC_MyReservations
  usecase "Consulter ses factures" as UC_Invoices

  usecase "Gerer les chambres" as UC_ManageRooms
  usecase "Gerer les reservations" as UC_ManageReservations
  usecase "Gerer les clients" as UC_ManageClients
  usecase "Gerer les paiements" as UC_ManagePayments
  usecase "Consulter le tableau de bord" as UC_Dashboard
  usecase "Consulter les rapports" as UC_Reports

  usecase "Gerer les tarifs" as UC_Tarifs
  usecase "Gerer les promotions" as UC_Promotions
  usecase "Gerer le personnel" as UC_Staff
  usecase "Gerer les reclamations" as UC_Reclamations
  usecase "Assigner les taches" as UC_AssignTasks
  usecase "Traiter une tache" as UC_ProcessTask
  usecase "Recevoir des notifications" as UC_Notifications
}

Visiteur --> UC_Home
Visiteur --> UC_ViewRooms
Visiteur --> UC_Register
Visiteur --> UC_Login

Client --> UC_Login
Client --> UC_Profile
Client --> UC_ViewRooms
Client --> UC_CreateReservation
Client --> UC_MyReservations
Client --> UC_Invoices
Client --> UC_Notifications

Receptionniste --> UC_Dashboard
Receptionniste --> UC_ManageRooms
Receptionniste --> UC_ManageReservations
Receptionniste --> UC_ManageClients
Receptionniste --> UC_ManagePayments
Receptionniste --> UC_Reclamations
Receptionniste --> UC_Reports

Admin --> UC_Dashboard
Admin --> UC_ManageRooms
Admin --> UC_Tarifs
Admin --> UC_Promotions
Admin --> UC_ManagePayments
Admin --> UC_Staff
Admin --> UC_Reports

Chef --> UC_Staff
Chef --> UC_Reclamations
Chef --> UC_AssignTasks
Chef --> UC_Reports
Chef --> UC_Notifications

Technicien --> UC_ProcessTask
Technicien --> UC_Notifications

Menage --> UC_ProcessTask
Menage --> UC_Notifications

UC_ViewRooms ..> UC_CreateReservation : <<extend>>
UC_ManageReservations ..> UC_ManagePayments : <<extend>>
UC_AssignTasks ..> UC_ProcessTask : <<include>>

@enduml
```
