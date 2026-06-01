import { AlertTriangle, RefreshCw, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import http from '../api/http';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { displayLabel } from '../utils/labels';

const emptyForm = { sujet: '', description: '', priorite: 'normale' };

export default function ReclamationsPage() {
  const [reclamations, setReclamations] = useState([]);
  const [filters, setFilters] = useState({ search: '', statut: '' });
  const [form, setForm] = useState(emptyForm);
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);

  const filteredReclamations = useMemo(() => {
    const search = filters.search.trim().toLowerCase();

    return reclamations.filter((reclamation) => {
      const matchesStatus = !filters.statut || reclamation.statut === filters.statut;
      const matchesSearch = !search || [
        reclamation.sujet,
        reclamation.description,
        reclamation.created_by?.name,
        reclamation.chambre?.numero,
      ].some((value) => String(value || '').toLowerCase().includes(search));

      return matchesStatus && matchesSearch;
    });
  }, [filters, reclamations]);

  const load = async () => {
    setLoading(true);
    setNotice(null);
    try {
      const response = await http.get('/reclamations', { params: { per_page: 100 } });
      setReclamations(response.data.data || []);
    } catch (error) {
      setReclamations([]);
      setNotice({ type: 'danger', text: 'Impossible de charger les reclamations.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const setValue = (name, value) => setForm((current) => ({ ...current, [name]: value }));

  const createReclamation = async (event) => {
    event.preventDefault();
    setNotice(null);
    try {
      await http.post('/reclamations', {
        ...form,
        statut: 'ouverte',
      });
      setForm(emptyForm);
      setNotice({ type: 'success', text: 'Reclamation ajoutee.' });
      await load();
    } catch (error) {
      setNotice({ type: 'danger', text: error.response?.data?.message || 'Impossible d ajouter la reclamation.' });
    }
  };

  const updateStatus = async (reclamation, statut) => {
    setNotice(null);
    try {
      await http.put(`/reclamations/${reclamation.id}`, { statut });
      setNotice({ type: 'success', text: 'Reclamation mise a jour.' });
      await load();
    } catch (error) {
      setNotice({ type: 'danger', text: error.response?.data?.message || 'Impossible de mettre a jour la reclamation.' });
    }
  };

  return (
    <div className="page-shell">
      <PageHeader
        title="Reclamations"
        subtitle="Creation, suivi et traitement des reclamations internes."
        kicker="Operations"
        actions={(
          <button className="btn btn-outline-secondary d-flex align-items-center gap-2" onClick={load}>
            <RefreshCw size={17} />
            Actualiser
          </button>
        )}
      />

      {notice && <div className={`alert alert-${notice.type}`}>{notice.text}</div>}

      <div className="row g-4 align-items-start">
        <div className="col-xl-4">
          <div className="panel form-panel p-3">
            <span className="section-kicker">Nouvelle</span>
            <h2 className="h5 mb-3">Ajouter une reclamation</h2>
            <form onSubmit={createReclamation}>
              <div className="mb-3">
                <label className="form-label">Sujet</label>
                <input className="form-control" value={form.sujet} onChange={(event) => setValue('sujet', event.target.value)} required />
              </div>
              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows="4" value={form.description} onChange={(event) => setValue('description', event.target.value)} />
              </div>
              <div className="mb-3">
                <label className="form-label">Priorite</label>
                <select className="form-select" value={form.priorite} onChange={(event) => setValue('priorite', event.target.value)}>
                  <option value="normale">Normale</option>
                  <option value="haute">Haute</option>
                  <option value="basse">Basse</option>
                </select>
              </div>
              <button className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2">
                <AlertTriangle size={17} />
                Enregistrer
              </button>
            </form>
          </div>
        </div>

        <div className="col-xl-8">
          <div className="panel table-panel p-3">
            <form className="filter-row d-flex gap-2 mb-3" onSubmit={(event) => event.preventDefault()}>
              <div className="input-group">
                <span className="input-group-text"><Search size={16} /></span>
                <input
                  className="form-control"
                  placeholder="Recherche sujet, description, createur ou chambre"
                  value={filters.search}
                  onChange={(event) => setFilters({ ...filters, search: event.target.value })}
                />
              </div>
              <select className="form-select filter-select" value={filters.statut} onChange={(event) => setFilters({ ...filters, statut: event.target.value })}>
                <option value="">Tous les statuts</option>
                <option value="ouverte">Ouverte</option>
                <option value="en cours">En cours</option>
                <option value="resolue">Resolue</option>
              </select>
            </form>

            {loading ? (
              <div className="text-muted p-4">Chargement...</div>
            ) : (
              <div className="table-responsive app-table-wrap">
                <table className="table app-table align-middle">
                  <thead><tr><th>Sujet</th><th>Cree par</th><th>Priorite</th><th>Statut</th><th className="text-end">Action</th></tr></thead>
                  <tbody>
                    {filteredReclamations.length === 0 && <tr><td colSpan="5" className="text-center text-muted py-4">Aucune reclamation</td></tr>}
                    {filteredReclamations.map((reclamation) => (
                      <tr key={reclamation.id}>
                        <td>
                          {reclamation.sujet}
                          <div className="text-muted small">{reclamation.description || '-'}</div>
                        </td>
                        <td>{reclamation.created_by?.name || '-'}</td>
                        <td>{displayLabel(reclamation.priorite)}</td>
                        <td><StatusBadge value={reclamation.statut} /></td>
                        <td className="text-end">
                          {reclamation.statut !== 'resolue' && (
                            <div className="d-flex justify-content-end gap-1">
                              <button className="btn btn-sm btn-outline-secondary" onClick={() => updateStatus(reclamation, 'en cours')}>Traiter</button>
                              <button className="btn btn-sm btn-outline-success" onClick={() => updateStatus(reclamation, 'resolue')}>Resoudre</button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
