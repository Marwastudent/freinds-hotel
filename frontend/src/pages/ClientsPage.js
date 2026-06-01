import ManagementPage from '../components/ManagementPage';
import { resourceService } from '../services/resourceService';

const service = resourceService('/clients');

export default function ClientsPage() {
  return (
    <ManagementPage
      title="Clients"
      subtitle="Fiches clients, coordonnees et pieces d'identite."
      service={service}
      fields={[
        { name: 'nom', label: 'Nom' },
        { name: 'prenom', label: 'Prenom' },
        { name: 'date_naissance', label: 'Date de naissance', type: 'date' },
        { name: 'telephone', label: 'Telephone' },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'piece_identite', label: "Piece d'identite" },
        { name: 'adresse', label: 'Adresse', type: 'textarea', full: true },
      ]}
      columns={[
        { key: 'nom', label: 'Nom', render: (row) => `${row.prenom} ${row.nom}` },
        { key: 'age', label: 'Age', render: (row) => row.age || '-' },
        { key: 'telephone', label: 'Telephone' },
        { key: 'email', label: 'Email' },
        { key: 'piece_identite', label: 'Identite' },
      ]}
    />
  );
}
