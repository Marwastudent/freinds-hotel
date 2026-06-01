import ManagementPage from '../components/ManagementPage';
import { resourceService } from '../services/resourceService';

const tarifs = resourceService('/tarifs');
const promotions = resourceService('/promotions');

export default function TarifsPage() {
  return (
    <div className="page-stack">
      <ManagementPage
        title="Tarifs"
        subtitle="Haute saison, basse saison et prix calcules par periode."
        service={tarifs}
        filterFields={[
          { name: 'saison', label: 'Toutes les saisons', options: ['haute saison', 'basse saison', 'offre promotionnelle'] },
        ]}
        fields={[
          { name: 'type_chambre', label: 'Type de chambre' },
          { name: 'saison', label: 'Saison', type: 'select', options: ['haute saison', 'basse saison', 'offre promotionnelle'] },
          { name: 'date_debut', label: 'Date debut', type: 'date' },
          { name: 'date_fin', label: 'Date fin', type: 'date' },
          { name: 'prix_base', label: 'Prix base', type: 'number' },
          { name: 'reduction_pourcentage', label: 'Reduction %', type: 'number' },
        ]}
        columns={[
          { key: 'type_chambre', label: 'Type' },
          { key: 'saison', label: 'Saison', status: true },
          { key: 'date_debut', label: 'Debut' },
          { key: 'date_fin', label: 'Fin' },
          { key: 'prix_final', label: 'Prix final', render: (row) => `${row.prix_final} MAD` },
        ]}
      />
      <ManagementPage
        title="Promotions"
        subtitle="Offres promotionnelles et reductions globales."
        service={promotions}
        filterFields={[
          { name: 'type_reduction', label: 'Tous les types', options: ['pourcentage', 'fixe'] },
        ]}
        fields={[
          { name: 'nom', label: 'Nom' },
          { name: 'code', label: 'Code' },
          { name: 'type_reduction', label: 'Type reduction', type: 'select', options: ['pourcentage', 'fixe'] },
          { name: 'valeur_reduction', label: 'Valeur', type: 'number' },
          { name: 'date_debut', label: 'Date debut', type: 'date' },
          { name: 'date_fin', label: 'Date fin', type: 'date' },
          { name: 'description', label: 'Description', type: 'textarea', full: true },
        ]}
        columns={[
          { key: 'nom', label: 'Nom' },
          { key: 'code', label: 'Code' },
          { key: 'type_reduction', label: 'Type' },
          { key: 'valeur_reduction', label: 'Valeur' },
          { key: 'actif', label: 'Actif', render: (row) => (row.actif ? 'oui' : 'non'), status: true },
        ]}
      />
    </div>
  );
}
