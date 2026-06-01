const labels = {
  confirmee: 'Confirmee',
  'en attente': 'En attente',
  'en sejour': 'En sejour',
  annulee: 'Annulee',
  terminee: 'Terminee',
  disponible: 'Disponible',
  occupee: 'Occupee',
  'en maintenance': 'En maintenance',
  'en menage': 'En menage',
  'a faire': 'A faire',
  'en cours': 'En cours',
  ouverte: 'Ouverte',
  resolue: 'Resolue',
  basse: 'Basse',
  normale: 'Normale',
  haute: 'Haute',
  menage: 'Menage',
  maintenance: 'Maintenance',
  general: 'General',
  payee: 'Payee',
  'non payee': 'Non payee',
  especes: 'Especes',
};

export const displayLabel = (value) => labels[String(value || '').toLowerCase()] || value || 'n/a';

export const optionLabels = (values) => values.map((value) => ({
  value,
  label: displayLabel(value),
}));
