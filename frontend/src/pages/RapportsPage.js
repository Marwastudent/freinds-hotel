import { Download, FileText } from 'lucide-react';
import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import { reportService } from '../services/resourceService';

const reports = [
  { type: 'reservations', label: 'Reservations' },
  { type: 'paiements', label: 'Factures' },
  { type: 'chambres', label: 'Chambres' },
  { type: 'clients', label: 'Clients' },
];

const previewColumns = {
  reservations: [
    { key: 'numero_reservation', label: 'Numero' },
    { key: 'client', label: 'Client', render: (row) => row.client ? `${row.client.prenom} ${row.client.nom}` : '-' },
    { key: 'chambre', label: 'Chambre', render: (row) => row.chambre?.numero || '-' },
    { key: 'date_arrivee', label: 'Arrivee', render: (row) => formatDate(row.date_arrivee) },
    { key: 'date_depart', label: 'Depart', render: (row) => formatDate(row.date_depart) },
    { key: 'statut', label: 'Statut' },
    { key: 'montant_total', label: 'Montant', render: (row) => `${row.montant_total || 0} MAD` },
  ],
  paiements: [
    { key: 'reference_paiement', label: 'Reference facture' },
    { key: 'reservation', label: 'Reservation', render: (row) => row.reservation?.numero_reservation || row.reservation_id },
    { key: 'client', label: 'Client', render: (row) => row.reservation?.client ? `${row.reservation.client.prenom} ${row.reservation.client.nom}` : '-' },
    { key: 'date_paiement', label: 'Date', render: (row) => formatDate(row.date_paiement) },
    { key: 'mode_paiement', label: 'Mode' },
    { key: 'statut', label: 'Statut' },
    { key: 'montant', label: 'Montant', render: (row) => `${row.montant || 0} MAD` },
  ],
  chambres: [
    { key: 'numero', label: 'Numero' },
    { key: 'type', label: 'Type' },
    { key: 'statut', label: 'Statut' },
    { key: 'capacite', label: 'Capacite' },
    { key: 'etage', label: 'Etage' },
    { key: 'prix_par_nuit', label: 'Prix', render: (row) => `${row.prix_par_nuit || 0} MAD` },
  ],
  clients: [
    { key: 'nom', label: 'Nom', render: (row) => `${row.prenom} ${row.nom}` },
    { key: 'telephone', label: 'Telephone' },
    { key: 'email', label: 'Email' },
    { key: 'piece_identite', label: 'Identite' },
    { key: 'reservations_count', label: 'Reservations' },
  ],
};

function formatDate(value) {
  return value ? String(value).slice(0, 10) : '-';
}

function cellValue(row, column) {
  return column.render ? column.render(row) : row[column.key] ?? '-';
}

export default function RapportsPage() {
  const [preview, setPreview] = useState({});

  const load = async (type) => {
    const data = await reportService.get(type);
    setPreview({ type, data: data.slice(0, 8) });
  };

  const downloadCsv = async (type) => {
    const response = await reportService.csv(type);
    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `rapport-${type}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="page-shell">
      <PageHeader
        title="Rapports"
        subtitle="Apercu des donnees principales et export CSV."
        kicker="Analyse"
      />

      <div className="row g-3">
        {reports.map((report) => (
          <div className="col-md-6 col-xl-3" key={report.type}>
            <div className="panel report-card p-3 h-100">
              <FileText className="text-success mb-3" />
              <h2 className="h5">{report.label}</h2>
              <div className="d-flex gap-2 mt-3">
                <button className="btn btn-outline-secondary btn-sm" onClick={() => load(report.type)}>Apercu</button>
                <button className="btn btn-primary btn-sm d-flex align-items-center gap-1" onClick={() => downloadCsv(report.type)}>
                  <Download size={14} />
                  CSV
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {preview.data && (
        <div className="panel p-3 mt-4">
          <span className="section-kicker">Apercu</span>
          <h2 className="h5 mb-3">Apercu {preview.type}</h2>
          <div className="table-responsive app-table-wrap">
            <table className="table app-table align-middle mb-0">
              <thead>
                <tr>
                  {(previewColumns[preview.type] || []).map((column) => <th key={column.key}>{column.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {preview.data.length === 0 && (
                  <tr><td className="text-muted text-center py-4" colSpan={(previewColumns[preview.type] || []).length}>Aucune donnee</td></tr>
                )}
                {preview.data.map((row) => (
                  <tr key={row.id}>
                    {(previewColumns[preview.type] || []).map((column) => <td key={column.key}>{cellValue(row, column)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
