import { Plus, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import ConfirmDialog from './ConfirmDialog';
import DataTable from './DataTable';
import PageHeader from './PageHeader';
import ResourceForm from './ResourceForm';

const emptyMeta = { current_page: 1, last_page: 1 };

export default function ManagementPage({ title, subtitle, service, fields, columns, initialFilters = {}, filterFields = [], extraActions, normalizeEdit, beforeSubmit }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(emptyMeta);
  const [filters, setFilters] = useState({ search: '', ...initialFilters });
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const formTitle = useMemo(() => (editing ? 'Modifier' : 'Ajouter'), [editing]);

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const response = await service.list({ ...filters, page });
      setRows(response.data || []);
      setMeta(response.meta || emptyMeta);
    } catch (error) {
      setRows([]);
      setMeta(emptyMeta);
      setNotice({
        type: 'danger',
        text: error.response?.status === 403
          ? 'Acces refuse pour ce module.'
          : 'Impossible de charger les donnees.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({});
    setErrors({});
    setNotice(null);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm(normalizeEdit ? normalizeEdit(row) : row);
    setErrors({});
    setNotice(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    setErrors({});
    try {
      const payload = beforeSubmit ? beforeSubmit(form) : form;
      if (editing) {
        await service.update(editing.id, payload);
      } else {
        await service.create(payload);
      }
      setForm({});
      setEditing(null);
      setNotice({ type: 'success', text: editing ? 'Modification enregistree.' : 'Element cree avec succes.' });
      await load(meta.current_page);
    } catch (error) {
      setErrors(error.response?.data?.errors || {});
      setNotice({ type: 'danger', text: 'Impossible d enregistrer. Verifiez les champs du formulaire.' });
    }
  };

  const remove = async (id) => {
    await service.remove(id);
    setPendingDelete(null);
    setNotice({ type: 'success', text: 'Element supprime.' });
    await load(meta.current_page);
  };

  return (
    <div className="page-shell">
      <PageHeader
        title={title}
        subtitle={subtitle}
        kicker="Gestion"
        actions={(
          <button className="btn btn-primary d-flex align-items-center gap-2" onClick={openCreate}>
            <Plus size={18} />
            Nouveau
          </button>
        )}
      />

      <div className="row g-4 align-items-start">
        <div className="col-xl-8 order-2 order-xl-1">
          <div className="panel table-panel p-3">
            {notice && <div className={`alert alert-${notice.type} py-2 mb-3`}>{notice.text}</div>}
            <form className="filter-row d-flex gap-2 mb-3" onSubmit={(event) => { event.preventDefault(); load(); }}>
              <div className="input-group">
                <span className="input-group-text"><Search size={16} /></span>
                <input
                  className="form-control"
                  placeholder="Recherche"
                  value={filters.search || ''}
                  onChange={(event) => setFilters({ ...filters, search: event.target.value })}
                />
              </div>
              {filterFields.map((field) => (
                <select
                  className="form-select filter-select"
                  key={field.name}
                  value={filters[field.name] || ''}
                  onChange={(event) => setFilters({ ...filters, [field.name]: event.target.value })}
                >
                  <option value="">{field.label}</option>
                  {(field.options || []).map((option) => (
                    <option key={option.value ?? option} value={option.value ?? option}>{option.label ?? option}</option>
                  ))}
                </select>
              ))}
              <button className="btn btn-outline-secondary" type="submit">Filtrer</button>
            </form>
            {loading ? <div className="text-muted p-4">Chargement...</div> : <DataTable columns={columns} rows={rows} onEdit={openEdit} onDelete={setPendingDelete} />}
            <div className="d-flex justify-content-between align-items-center mt-3">
              <small className="text-muted">Page {meta.current_page} / {meta.last_page}</small>
              <div className="btn-group">
                <button className="btn btn-outline-secondary btn-sm" disabled={meta.current_page <= 1} onClick={() => load(meta.current_page - 1)}>Precedent</button>
                <button className="btn btn-outline-secondary btn-sm" disabled={meta.current_page >= meta.last_page} onClick={() => load(meta.current_page + 1)}>Suivant</button>
              </div>
            </div>
          </div>
          {extraActions?.({ reload: load })}
        </div>

        <div className="col-xl-4 order-1 order-xl-2">
          <div className="panel form-panel p-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <span className="section-kicker">Formulaire</span>
                <h2 className="h5 mb-0">{formTitle}</h2>
              </div>
              {editing && (
                <button className="btn btn-sm btn-outline-secondary" onClick={() => { setEditing(null); setForm({}); }}>
                  <X size={15} />
                </button>
              )}
            </div>
            <form onSubmit={submit}>
              <ResourceForm fields={fields} values={form} errors={errors} onChange={(name, value) => setForm({ ...form, [name]: value })} />
              <button className="btn btn-primary w-100 mt-3" type="submit">{editing ? 'Enregistrer' : 'Creer'}</button>
            </form>
          </div>
        </div>
      </div>
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Supprimer cet element"
        message="Cette action est definitive. Voulez-vous continuer ?"
        confirmLabel="Supprimer"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => remove(pendingDelete)}
      />
    </div>
  );
}
