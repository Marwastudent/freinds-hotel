import { BedDouble, CalendarPlus, CheckCircle2, LogIn, LogOut, RefreshCw, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import http from '../api/http';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { dashboardService } from '../services/resourceService';

const emptyReclamation = { sujet: '', description: '', priorite: 'normale' };

export default function ReceptionWorkspacePage() {
  const [stats, setStats] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [reclamationForm, setReclamationForm] = useState(emptyReclamation);
  const [notice, setNotice] = useState(null);

  const load = async () => {
    try {
      const [dashboard, reservationsResponse] = await Promise.all([
        dashboardService.stats(),
        http.get('/reservations', { params: { per_page: 20 } }),
      ]);
      setStats(dashboard);
      setReservations(reservationsResponse.data.data || []);
    } catch (error) {
      setStats(null);
      setReservations([]);
      setNotice({ type: 'danger', text: 'Impossible de charger les donnees reception.' });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateReservationStatus = async (id, action, successText) => {
    setNotice(null);
    try {
      await http.patch(`/reservations/${id}/${action}`);
      setNotice({ type: 'success', text: successText });
      await load();
    } catch (error) {
      setNotice({ type: 'danger', text: error.response?.data?.message || 'Action impossible pour cette reservation.' });
    }
  };

  const setReclamationValue = (name, value) => setReclamationForm((current) => ({ ...current, [name]: value }));

  const sendReclamation = async (event) => {
    event.preventDefault();
    setNotice(null);
    try {
      await http.post('/reclamations', {
        ...reclamationForm,
        statut: 'ouverte',
      });
      setReclamationForm(emptyReclamation);
      setNotice({ type: 'success', text: 'Reclamation envoyee au chef personnel.' });
    } catch (error) {
      setNotice({ type: 'danger', text: error.response?.data?.message || 'Impossible d envoyer la reclamation.' });
    }
  };

  return (
    <div className="page-shell">
      <PageHeader
        title="Espace receptionniste"
        subtitle="Arrivees, reservations, clients et disponibilites."
        kicker="Workspace"
        actions={(
          <button className="btn btn-outline-secondary d-flex align-items-center gap-2" onClick={load}>
            <RefreshCw size={17} />
            Actualiser
          </button>
        )}
      />

      {notice && <div className={`alert alert-${notice.type}`}>{notice.text}</div>}

      <div className="row g-3 mb-4">
        <div className="col-md-4"><StatCard icon={CalendarPlus} label="Reservations" value={stats?.general?.reservations} /></div>
        <div className="col-md-4"><StatCard icon={BedDouble} label="Chambres disponibles" value={stats?.general?.chambres_disponibles} /></div>
        <div className="col-md-4"><StatCard icon={Users} label="Clients" value={stats?.general?.clients} /></div>
      </div>

      <div className="row g-4">
        <div className="col-xl-8">
          <div className="panel table-panel p-3">
            <span className="section-kicker">Journee</span>
            <h2 className="h5 mb-3">Reservations a suivre</h2>
            <div className="table-responsive app-table-wrap">
              <table className="table app-table align-middle">
                <thead><tr><th>Numero</th><th>Client</th><th>Chambre</th><th>Dates</th><th>Statut</th><th className="text-end">Action</th></tr></thead>
                <tbody>
                  {reservations.length === 0 && (
                    <tr><td colSpan="6" className="text-center text-muted py-4">Aucune reservation a suivre</td></tr>
                  )}
                  {reservations.map((reservation) => (
                    <tr key={reservation.id}>
                      <td>{reservation.numero_reservation}</td>
                      <td>{reservation.client?.prenom} {reservation.client?.nom}</td>
                      <td>{reservation.chambre?.numero || '-'}</td>
                      <td>{reservation.date_arrivee} au {reservation.date_depart}</td>
                      <td><StatusBadge value={reservation.statut} /></td>
                      <td className="text-end">
                        <div className="d-flex justify-content-end gap-1">
                          {reservation.statut === 'en attente' && (
                            <button
                              className="btn btn-sm btn-icon btn-outline-success"
                              onClick={() => updateReservationStatus(reservation.id, 'confirm', 'Reservation confirmee.')}
                              title="Confirmer"
                            >
                              <CheckCircle2 size={15} />
                            </button>
                          )}
                          {reservation.statut === 'confirmee' && (
                            <button
                              className="btn btn-sm btn-icon btn-outline-primary"
                              onClick={() => updateReservationStatus(reservation.id, 'check-in', 'Check-in effectue.')}
                              title="Check-in"
                            >
                              <LogIn size={15} />
                            </button>
                          )}
                          {reservation.statut === 'en sejour' && (
                            <button
                              className="btn btn-sm btn-icon btn-outline-secondary"
                              onClick={() => updateReservationStatus(reservation.id, 'check-out', 'Check-out effectue. La chambre passe en menage.')}
                              title="Check-out"
                            >
                              <LogOut size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="col-xl-4">
          <div className="panel action-panel p-3">
            <span className="section-kicker">Raccourcis</span>
            <h2 className="h5 mb-3">Actions rapides</h2>
            <div className="d-grid gap-2">
              <Link className="btn btn-primary d-flex align-items-center justify-content-center gap-2" to="/app/reservations"><CalendarPlus size={17} /> Nouvelle reservation</Link>
              <Link className="btn btn-outline-secondary d-flex align-items-center justify-content-center gap-2" to="/app/clients"><Users size={17} /> Ajouter client</Link>
              <Link className="btn btn-outline-secondary d-flex align-items-center justify-content-center gap-2" to="/app/chambres"><CheckCircle2 size={17} /> Verifier chambres</Link>
            </div>
          </div>

          <div className="panel form-panel p-3 mt-4">
            <span className="section-kicker">Reclamation</span>
            <h2 className="h5 mb-3">Envoyer au chef personnel</h2>
            <form onSubmit={sendReclamation}>
              <div className="mb-3">
                <label className="form-label">Sujet</label>
                <input className="form-control" value={reclamationForm.sujet} onChange={(event) => setReclamationValue('sujet', event.target.value)} required />
              </div>
              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows="3" value={reclamationForm.description} onChange={(event) => setReclamationValue('description', event.target.value)} />
              </div>
              <div className="mb-3">
                <label className="form-label">Priorite</label>
                <select className="form-select" value={reclamationForm.priorite} onChange={(event) => setReclamationValue('priorite', event.target.value)}>
                  <option value="normale">Normale</option>
                  <option value="haute">Haute</option>
                  <option value="basse">Basse</option>
                </select>
              </div>
              <button className="btn btn-primary w-100">Envoyer la reclamation</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
