import ManagementPage from '../components/ManagementPage';
import { resourceService } from '../services/resourceService';
import { optionLabels } from '../utils/labels';

const service = resourceService('/chambres');

const equipmentText = (value) => (Array.isArray(value) ? value.join(', ') : value || '');

export default function ChambresPage() {
  return (
    <ManagementPage
      title="Chambres"
      subtitle="Gestion admin avec image, numero automatique, etage, lits, equipements et vue."
      service={service}
      filterFields={[
        { name: 'statut', label: 'Tous les statuts', options: optionLabels(['disponible', 'occupee', 'en maintenance', 'en menage']) },
        { name: 'type', label: 'Tous les types', options: ['VIP', 'Confort', 'Standard'] },
      ]}
      fields={[
        { name: 'image', label: 'Image de la chambre', type: 'file', preview: 'image_url', full: true },
        { name: 'type', label: 'Type de chambre', type: 'select', options: ['VIP', 'Confort', 'Standard'] },
        { name: 'prix_par_nuit', label: 'Prix par nuit', type: 'number' },
        { name: 'statut', label: 'Statut', type: 'select', options: optionLabels(['disponible', 'occupee', 'en maintenance', 'en menage']) },
        { name: 'capacite', label: 'Capacite', type: 'number' },
        { name: 'etage', label: 'Etage', type: 'number' },
        { name: 'nombre_lits', label: 'Nombre de lits', type: 'number' },
        { name: 'vue', label: 'Vue offerte', type: 'select', options: ['mer', 'jardin', 'piscine'] },
        { name: 'equipements', label: 'Equipements disponibles', type: 'textarea', full: true },
        { name: 'description', label: 'Description detaillee', type: 'textarea', full: true },
      ]}
      columns={[
        {
          key: 'image_url',
          label: 'Image',
          render: (row) => (
            row.image_url
              ? <img src={row.image_url} alt="" className="rounded object-fit-cover" style={{ width: 64, height: 44 }} />
              : <span className="text-muted">Aucune</span>
          ),
        },
        { key: 'numero', label: 'Numero' },
        { key: 'type', label: 'Type' },
        { key: 'prix_par_nuit', label: 'Prix', render: (row) => `${row.prix_par_nuit} MAD` },
        { key: 'capacite', label: 'Cap.' },
        { key: 'etage', label: 'Etage' },
        { key: 'nombre_lits', label: 'Lits' },
        { key: 'vue', label: 'Vue' },
        { key: 'statut', label: 'Statut', status: true },
      ]}
      normalizeEdit={(row) => ({
        ...row,
        image: null,
        equipements: equipmentText(row.equipements),
      })}
      beforeSubmit={(form) => ({
        ...form,
        equipements: equipmentText(form.equipements),
      })}
    />
  );
}
