import { CalendarCheck, CheckCircle2, LogIn, LogOut, RefreshCw, Search, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import http from '../api/http';
import ConfirmDialog from '../components/ConfirmDialog';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { resourceService } from '../services/resourceService';
import { optionLabels } from '../utils/labels';

const reservationsService = resourceService('/reservations');
const clientsService = resourceService('/clients');

const today = new Date().toISOString().slice(0, 10);

export default function ReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [clients, setClients] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [pendingCancel, setPendingCancel] = useState(null);
  const [form, setForm] = useState({
    client_id: '',
    chambre_id: '',
    date_arrivee: today,
    date_depart: '',
    nombre_personnes: 1,
    statut: 'confirmee',
  });

  const selectedClient = useMemo(
    () => clients.find((client) => String(client.id) === String(form.client_id)),
    [clients, form.client_id],
  );

  const loadReservations = async () => {
    const response = await reservationsService.list({ per_page: 20 });
    setReservations(response.data || []);
  };

  const loadClients = async () => {
    const response = await clientsService.list({ per_page: 100 });
    setClients(response.data || []);
  };

  const loadRooms = async () => {
    if (!form.date_arrivee || !form.date_depart || !form.nombre_personnes) {
      setRooms([]);
      return;
    }

    setLoadingRooms(true);
    const response = await http.get('/chambres/availability', {
      params: {
        client_id: form.client_id || undefined,
        date_arrivee: form.date_arrivee,
        date_depart: form.date_depart,
        nombre_personnes: form.nombre_personnes,
      },
    });
    setRooms(response.data.data || []);
    setLoadingRooms(false);
  };

  useEffect(() => {
    loadReservations();
    loadClients();
  }, []);

  useEffect(() => {
    loadRooms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.client_id, form.date_arrivee, form.date_depart, form.nombre_personnes]);

  const setValue = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setErrors({});
    setNotice(null);

    try {
      await reservationsService.create({
        ...form,
        chambre_id: form.chambre_id || undefined,
      });
      setForm({
        client_id: '',
        chambre_id: '',
        date_arrivee: today,
        date_depart: '',
        nombre_personnes: 1,
        statut: 'confirmee',
      });
      setRooms([]);
      setNotice({ type: 'success', text: 'Reservation enregistree avec succes.' });
      await loadReservations();
    } catch (error) {
      setErrors(error.response?.data?.errors || {});
      setNotice({ type: 'danger', text: 'Impossible d enregistrer cette reservation.' });
    }
  };

  const cancelReservation = async (id) => {
    await http.patch(`/reservations/${id}/cancel`);
    setPendingCancel(null);
    setNotice({ type: 'success', text: 'Reservation annulee.' });
    await loadReservations();
    await loadRooms();
  };

  const updateReservationStatus = async (id, action, successText) => {
    setNotice(null);
    try {
      await http.patch(`/reservations/${id}/${action}`);
      setNotice({ type: 'success', text: successText });
      await loadReservations();
      await loadRooms();
    } catch (error) {
      setNotice({ type: 'danger', text: error.response?.data?.message || 'Action impossible pour cette reservation.' });
    }
  };

  return (
    <div className="page-shell">
      <PageHeader
        title="Reservations"
        subtitle="Disponibilite par client, dates, nombre de personnes et acces prioritaire au premier etage."
        kicker="Reception"
        actions={(
          <button className="btn btn-outline-secondary d-flex align-items-center gap-2" onClick={loadReservations}>
            <RefreshCw size={17} />
            Actualiser
          </button>
        )}
      />

      <div className="row g-4 align-items-start">
        <div className="col-xl-5 order-1">
          <div className="panel form-panel p-3">
            <span className="section-kicker">Creation</span>
            <h2 className="h5 mb-3">Nouvelle reservation</h2>
            {notice && <div className={`alert alert-${notice.type} py-2`}>{notice.text}</div>}
            <form onSubmit={submit}>
              <div className="mb-3">
                <label className="form-label">Client</label>
                <select className={`form-select ${errors.client_id ? 'is-invalid' : ''}`} value={form.client_id} onChange={(event) => setValue('client_id', event.target.value)}>
                  <option value="">Choisir un client</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.prenom} {client.nom}{client.age ? ` - ${client.age} ans` : ''}
                    </option>
                  ))}
                </select>
                {selectedClient?.senior && (
                  <small className="text-success">Client de plus de 60 ans : seules les chambres disponibles au premier etage sont affichees.</small>
                )}
                {errors.client_id && <div className="invalid-feedback d-block">{errors.client_id[0]}</div>}
              </div>

              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Date d'arrivee</label>
                  <input className={`form-control ${errors.date_arrivee ? 'is-invalid' : ''}`} type="date" value={form.date_arrivee} onChange={(event) => setValue('date_arrivee', event.target.value)} />
                  {errors.date_arrivee && <div className="invalid-feedback d-block">{errors.date_arrivee[0]}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label">Date de depart</label>
                  <input className={`form-control ${errors.date_depart ? 'is-invalid' : ''}`} type="date" value={form.date_depart} onChange={(event) => setValue('date_depart', event.target.value)} />
                  {errors.date_depart && <div className="invalid-feedback d-block">{errors.date_depart[0]}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label">Nombre de personnes</label>
                  <input className={`form-control ${errors.nombre_personnes ? 'is-invalid' : ''}`} type="number" min="1" value={form.nombre_personnes} onChange={(event) => setValue('nombre_personnes', event.target.value)} />
                  {errors.nombre_personnes && <div className="invalid-feedback d-block">{errors.nombre_personnes[0]}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label">Statut</label>
                  <select className="form-select" value={form.statut} onChange={(event) => setValue('statut', event.target.value)}>
                    {optionLabels(['confirmee', 'en attente', 'en sejour', 'annulee', 'terminee']).map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-3">
                <label className="form-label d-flex align-items-center gap-2"><Search size={16} /> Chambres disponibles</label>
                <select className={`form-select ${errors.chambre_id ? 'is-invalid' : ''}`} value={form.chambre_id} onChange={(event) => setValue('chambre_id', event.target.value)}>
                  <option value="">Affectation automatique</option>
                  {rooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      Chambre {room.numero} - {room.type} - etage {room.etage} - {room.capacite} pers. - {room.prix_par_nuit} MAD
                    </option>
                  ))}
                </select>
                {loadingRooms && <small className="text-muted">Recherche des chambres...</small>}
                {!loadingRooms && form.date_depart && rooms.length === 0 && <small className="text-danger">Aucune chambre disponible pour ces criteres.</small>}
                {errors.chambre_id && <div className="invalid-feedback d-block">{errors.chambre_id[0]}</div>}
              </div>

              <button className="btn btn-primary w-100 mt-3 d-flex justify-content-center align-items-center gap-2">
                <CalendarCheck size={17} />
                Enregistrer la reservation
              </button>
            </form>
          </div>
        </div>

        <div className="col-xl-7 order-2">
          <div className="panel table-panel p-3">
            <span className="section-kicker">Suivi</span>
            <h2 className="h5 mb-3">Liste des reservations</h2>
            <div className="table-responsive app-table-wrap">
              <table className="table app-table align-middle">
                <thead>
                  <tr>
                    <th>Identifiant</th>
                    <th>Client</th>
                    <th>Chambre</th>
                    <th>Dates</th>
                    <th>Personnes</th>
                    <th>Statut</th>
                    <th className="text-end action-column">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.length === 0 && <tr><td colSpan="7" className="text-center text-muted py-4">Aucune reservation</td></tr>}
                  {reservations.map((reservation) => (
                    <tr key={reservation.id}>
                      <td>{reservation.numero_reservation}</td>
                      <td>{reservation.client ? `${reservation.client.prenom} ${reservation.client.nom}` : reservation.client_id}</td>
                      <td>{reservation.chambre ? `${reservation.chambre.numero} (${reservation.chambre.etage}e)` : '-'}</td>
                      <td>{reservation.date_arrivee} au {reservation.date_depart}</td>
                      <td>{reservation.nombre_personnes}</td>
                      <td><StatusBadge value={reservation.statut} /></td>
                      <td className="text-end action-column">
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
                          {!['annulee', 'terminee'].includes(String(reservation.statut).toLowerCase()) && (
                            <button className="btn btn-sm btn-icon btn-outline-danger" onClick={() => setPendingCancel(reservation.id)} title="Annuler">
                              <XCircle size={15} />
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
      </div>
      <ConfirmDialog
        open={Boolean(pendingCancel)}
        title="Annuler la reservation"
        message="La chambre sera remise disponible si la reservation est annulee."
        confirmLabel="Annuler"
        onCancel={() => setPendingCancel(null)}
        onConfirm={() => cancelReservation(pendingCancel)}
      />
    </div>
  );
}
