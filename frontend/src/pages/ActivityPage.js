import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import { activityService } from '../services/resourceService';

export default function ActivityPage() {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1 });
  const [filters, setFilters] = useState({ search: '', entity_type: '' });

  const load = async (page = 1) => {
    const response = await activityService.list({ ...filters, page });
    setRows(response.data || []);
    setMeta(response.meta || { current_page: 1, last_page: 1 });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="page-shell">
      <PageHeader title="Historique d'activite" subtitle="Actions importantes effectuees dans l'application." kicker="Audit" />
      <div className="panel table-panel p-3">
        <form className="filter-grid mb-3" onSubmit={(event) => { event.preventDefault(); load(); }}>
          <input className="form-control" placeholder="Recherche action ou module" value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} />
          <select className="form-select" value={filters.entity_type} onChange={(event) => setFilters({ ...filters, entity_type: event.target.value })}>
            <option value="">Tous les modules</option>
            <option value="chambres">Chambres</option>
            <option value="reservations">Reservations</option>
            <option value="clients">Clients</option>
            <option value="paiements">Factures</option>
            <option value="personnel">Personnel</option>
          </select>
          <button className="btn btn-outline-secondary">Filtrer</button>
        </form>
        <div className="table-responsive app-table-wrap">
          <table className="table app-table align-middle mb-0">
            <thead><tr><th>Date</th><th>Utilisateur</th><th>Action</th><th>Module</th><th>IP</th></tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan="5" className="text-center text-muted py-4">Aucune activite</td></tr>}
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{new Date(row.created_at).toLocaleString()}</td>
                  <td>{row.user?.name || row.user?.email || '-'}</td>
                  <td>{row.action}</td>
                  <td>{row.entity_type || '-'}</td>
                  <td>{row.ip_address || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="d-flex justify-content-between align-items-center mt-3">
          <small className="text-muted">Page {meta.current_page} / {meta.last_page}</small>
          <div className="btn-group">
            <button className="btn btn-outline-secondary btn-sm" disabled={meta.current_page <= 1} onClick={() => load(meta.current_page - 1)}>Precedent</button>
            <button className="btn btn-outline-secondary btn-sm" disabled={meta.current_page >= meta.last_page} onClick={() => load(meta.current_page + 1)}>Suivant</button>
          </div>
        </div>
      </div>
    </div>
  );
}
