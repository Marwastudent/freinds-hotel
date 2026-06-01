# MLD - Freinds Hotel

Ce MLD correspond aux tables principales du module hotelier Laravel.

## Tables

### users

**users**(
  **id**,
  name,
  email,
  email_verified_at,
  password,
  remember_token,
  created_at,
  updated_at
)

- PK: `id`
- Unique: `email`

### roles

**roles**(
  **id**,
  name,
  slug,
  description,
  created_at,
  updated_at
)

- PK: `id`
- Unique: `slug`

### permissions

**permissions**(
  **id**,
  name,
  slug,
  description,
  created_at,
  updated_at
)

- PK: `id`
- Unique: `slug`

### role_user

**role_user**(
  **role_id**,
  **user_id**,
  created_at,
  updated_at
)

- PK: (`role_id`, `user_id`)
- FK: `role_id` -> `roles.id`
- FK: `user_id` -> `users.id`

### permission_role

**permission_role**(
  **permission_id**,
  **role_id**,
  created_at,
  updated_at
)

- PK: (`permission_id`, `role_id`)
- FK: `permission_id` -> `permissions.id`
- FK: `role_id` -> `roles.id`

### clients

**clients**(
  **id**,
  user_id,
  nom,
  prenom,
  date_naissance,
  telephone,
  email,
  adresse,
  piece_identite,
  created_at,
  updated_at
)

- PK: `id`
- FK: `user_id` -> `users.id`
- Unique: `user_id`

### chambres

**chambres**(
  **id**,
  numero,
  image_path,
  type,
  prix_par_nuit,
  statut,
  description,
  capacite,
  etage,
  nombre_lits,
  equipements,
  vue,
  created_at,
  updated_at
)

- PK: `id`
- Unique: `numero`

### reservations

**reservations**(
  **id**,
  numero_reservation,
  client_id,
  chambre_id,
  date_arrivee,
  date_depart,
  nombre_personnes,
  statut,
  montant_total,
  created_at,
  updated_at
)

- PK: `id`
- FK: `client_id` -> `clients.id`
- FK: `chambre_id` -> `chambres.id`
- Unique: `numero_reservation`

### paiements

**paiements**(
  **id**,
  reference_paiement,
  reservation_id,
  montant,
  date_paiement,
  statut,
  mode_paiement,
  created_at,
  updated_at
)

- PK: `id`
- FK: `reservation_id` -> `reservations.id`
- Unique: `reference_paiement`

### tarifs

**tarifs**(
  **id**,
  type_chambre,
  saison,
  date_debut,
  date_fin,
  prix_base,
  prix_final,
  reduction_pourcentage,
  actif,
  created_at,
  updated_at
)

- PK: `id`
- Index: (`type_chambre`, `date_debut`, `date_fin`)

### promotions

**promotions**(
  **id**,
  nom,
  code,
  description,
  type_reduction,
  valeur_reduction,
  date_debut,
  date_fin,
  actif,
  created_at,
  updated_at
)

- PK: `id`
- Unique: `code`

### staff_tasks

**staff_tasks**(
  **id**,
  titre,
  description,
  type,
  chambre_id,
  assigned_to,
  assigned_by,
  statut,
  priorite,
  date_echeance,
  created_at,
  updated_at
)

- PK: `id`
- FK: `chambre_id` -> `chambres.id`
- FK: `assigned_to` -> `users.id`
- FK: `assigned_by` -> `users.id`

### reclamations

**reclamations**(
  **id**,
  client_id,
  reservation_id,
  chambre_id,
  assigned_to,
  created_by,
  sujet,
  description,
  statut,
  priorite,
  created_at,
  updated_at
)

- PK: `id`
- FK: `client_id` -> `clients.id`
- FK: `reservation_id` -> `reservations.id`
- FK: `chambre_id` -> `chambres.id`
- FK: `assigned_to` -> `users.id`
- FK: `created_by` -> `users.id`

### activity_logs

**activity_logs**(
  **id**,
  user_id,
  action,
  entity_type,
  entity_id,
  metadata,
  ip_address,
  user_agent,
  created_at,
  updated_at
)

- PK: `id`
- FK: `user_id` -> `users.id`

## Relations principales

- `users` 1,1 -> 0,1 `clients`
- `users` 0,n -> 0,n `roles` via `role_user`
- `roles` 0,n -> 0,n `permissions` via `permission_role`
- `clients` 1,1 -> 0,n `reservations`
- `chambres` 1,1 -> 0,n `reservations`
- `reservations` 1,1 -> 0,n `paiements`
- `chambres` 1,1 -> 0,n `staff_tasks`
- `users` 1,1 -> 0,n `staff_tasks` via `assigned_to`
- `users` 1,1 -> 0,n `staff_tasks` via `assigned_by`
- `clients` 0,1 -> 0,n `reclamations`
- `reservations` 0,1 -> 0,n `reclamations`
- `chambres` 0,1 -> 0,n `reclamations`
- `users` 0,1 -> 0,n `reclamations` via `assigned_to`
- `users` 0,1 -> 0,n `reclamations` via `created_by`
- `users` 0,1 -> 0,n `activity_logs`
