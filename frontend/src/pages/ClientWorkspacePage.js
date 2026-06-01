import { BedDouble, CalendarCheck, CreditCard, FileText, RefreshCw, Save, Trash2, UserCircle, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import http from '../api/http';
import ConfirmDialog from '../components/ConfirmDialog';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

const today = new Date().toISOString().slice(0, 10);
const apiOrigin = (process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api').replace(/\/api\/?$/, '');
const roomImages = {
  VIP: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
  Confort: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80',
  Standard: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
};

const roomImage = (room) => {
  if (room.image_url?.startsWith('/')) {
    return `${apiOrigin}${room.image_url}`;
  }

  return room.image_url || roomImages[room.type] || roomImages.Standard;
};

const clientSections = [
  { key: 'chambres', label: 'Chambres', icon: BedDouble },
  { key: 'reservation', label: 'Reserver', icon: CalendarCheck },
  { key: 'profil', label: 'Profil', icon: UserCircle },
  { key: 'reservations', label: 'Mes reservations', icon: FileText },
  { key: 'factures', label: 'Factures', icon: CreditCard },
];

export default function ClientWorkspacePage() {
  const location = useLocation();
  const selectedRoomId = new URLSearchParams(location.search).get('chambre') || '';
  const { logout, setCurrentUser, user } = useAuth();
  const [activeSection, setActiveSection] = useState(selectedRoomId ? 'reservation' : 'chambres');
  const [profile, setProfile] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [catalogRooms, setCatalogRooms] = useState([]);
  const [notice, setNotice] = useState(null);
  const [pendingCancel, setPendingCancel] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(false);
  const [form, setForm] = useState({
    chambre_id: selectedRoomId,
    date_arrivee: today,
    date_depart: '',
    nombre_personnes: 1,
  });
  const factures = reservations.map((reservation) => {
    const paiement = reservation.paiements?.[0];

    return {
      id: reservation.id,
      reference: paiement?.reference_paiement || `FACT-${reservation.numero_reservation}`,
      reservation: reservation.numero_reservation,
      mode: paiement?.mode_paiement || 'especes',
      montant: paiement?.montant ?? reservation.montant_total ?? 0,
      statut: paiement?.statut || 'non payee',
    };
  });

  const load = async () => {
    try {
      const [profileResponse, reservationsResponse] = await Promise.all([
        http.get('/client-space/profile'),
        http.get('/client-space/reservations'),
      ]);
      setProfile(profileResponse.data.data);
      setReservations(reservationsResponse.data.data || []);
    } catch (error) {
      setNotice({
        type: 'danger',
        text: error.response?.status === 403
          ? 'Acces client refuse. Reconnectez-vous avec un compte client.'
          : 'Impossible de charger votre espace client.',
      });
    }
  };

  const loadCatalogRooms = async () => {
    try {
      const response = await http.get('/public/chambres', { params: { per_page: 12 } });
      setCatalogRooms(response.data.data || []);
    } catch (error) {
      setCatalogRooms([]);
    }
  };

  const loadAll = async () => {
    await Promise.all([load(), loadCatalogRooms()]);
  };

  const loadRooms = async () => {
    if (!form.date_arrivee || !form.date_depart || !form.nombre_personnes) {
      setRooms([]);
      return;
    }

    try {
      const response = await http.get('/chambres/availability', {
        params: {
          date_arrivee: form.date_arrivee,
          date_depart: form.date_depart,
          nombre_personnes: form.nombre_personnes,
        },
      });
      setRooms(response.data.data || []);
    } catch (error) {
      setRooms([]);
      setNotice({ type: 'danger', text: 'Impossible de charger les chambres disponibles.' });
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadRooms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.date_arrivee, form.date_depart, form.nombre_personnes]);

  const updateProfile = async (event) => {
    event.preventDefault();
    setNotice(null);
    try {
      const response = await http.put('/client-space/profile', profile);
      setProfile(response.data.data);
      setCurrentUser({ ...user, name: `${profile.prenom} ${profile.nom}`, email: profile.email });
      setNotice({ type: 'success', text: 'Profil client mis a jour.' });
    } catch (error) {
      setNotice({ type: 'danger', text: error.response?.data?.message || 'Impossible de mettre a jour le profil.' });
    }
  };

  const createReservation = async (event) => {
    event.preventDefault();
    setNotice(null);
    try {
      await http.post('/client-space/reservations', {
        ...form,
        chambre_id: form.chambre_id || undefined,
      });
      setForm({ chambre_id: '', date_arrivee: today, date_depart: '', nombre_personnes: 1 });
      setRooms([]);
      setNotice({ type: 'success', text: 'Reservation envoyee. Son statut est en attente.' });
      setActiveSection('reservations');
      await load();
    } catch (error) {
      setNotice({ type: 'danger', text: error.response?.data?.message || 'Reservation impossible.' });
    }
  };

  const cancelReservation = async (id) => {
    await http.patch(`/client-space/reservations/${id}/cancel`);
    setPendingCancel(null);
    setNotice({ type: 'success', text: 'Reservation annulee.' });
    await load();
  };

  const deleteProfile = async () => {
    await http.delete('/client-space/profile');
    setPendingDelete(false);
    await logout();
  };

  const setProfileValue = (name, value) => setProfile((current) => ({ ...current, [name]: value }));
  const setReservationValue = (name, value) => setForm((current) => ({ ...current, [name]: value }));
  const chooseRoom = (roomId) => {
    setReservationValue('chambre_id', roomId);
    setActiveSection('reservation');
    setNotice({ type: 'success', text: 'Chambre selectionnee. Completez les dates pour reserver.' });
  };
  const roomOptions = rooms.length > 0 ? rooms : catalogRooms;

  return (
    <div className="page-shell">
      <PageHeader
        title="Espace client"
        subtitle="Profil, reservations et factures avec statut payee ou non payee."
        kicker="Client"
        actions={(
          <button className="btn btn-outline-secondary d-flex align-items-center gap-2" onClick={loadAll}>
            <RefreshCw size={17} />
            Actualiser
          </button>
        )}
      />

      {notice && <div className={`alert alert-${notice.type}`}>{notice.text}</div>}

      <div className="client-section-nav panel p-2 mb-4" role="tablist" aria-label="Fonctionnalites client">
        {clientSections.map(({ key, label, icon: Icon }) => (
          <button
            type="button"
            key={key}
            className={`client-section-tab ${activeSection === key ? 'active' : ''}`}
            onClick={() => setActiveSection(key)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {activeSection === 'chambres' && (
        <div className="panel p-3">
          <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
            <div>
              <span className="section-kicker">Chambres</span>
              <h2 className="h5 mb-1">Chambres disponibles</h2>
              <p className="text-muted mb-0">Images, descriptions, prix et details de chaque chambre disponible.</p>
            </div>
          </div>
          <div className="row g-3">
            {catalogRooms.length === 0 && <div className="col-12 text-center text-muted py-4">Aucune chambre disponible</div>}
            {catalogRooms.map((room) => (
              <div className="col-md-6 col-xl-4" key={room.id}>
                <div className="room-card h-100 p-0 overflow-hidden">
                  <img
                    src={roomImage(room)}
                    alt={`Chambre ${room.numero}`}
                    className="w-100 object-fit-cover"
                    style={{ height: 180 }}
                    onError={(event) => {
                      event.currentTarget.src = roomImages[room.type] || roomImages.Standard;
                    }}
                  />
                  <div className="p-3">
                    <div className="d-flex justify-content-between align-items-start gap-3">
                      <div>
                        <strong>Chambre {room.numero}</strong>
                        <div className="text-muted small">{room.type}</div>
                      </div>
                      <strong>{room.prix_par_nuit} MAD</strong>
                    </div>
                    <p className="text-muted small mt-2 mb-2">{room.description || 'Chambre disponible avec details de confort.'}</p>
                    <div className="text-muted small">
                      {room.capacite} pers. - {room.nombre_lits} lit(s) - etage {room.etage} - vue {room.vue || 'standard'}
                    </div>
                    {Array.isArray(room.equipements) && room.equipements.length > 0 && (
                      <div className="text-muted small mt-1">{room.equipements.join(', ')}</div>
                    )}
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm w-100 mt-3"
                      onClick={() => chooseRoom(room.id)}
                    >
                      Choisir cette chambre
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'reservation' && (
        <div className="panel form-panel p-3">
          <span className="section-kicker">Reservation</span>
          <h2 className="h5 mb-3">Nouvelle reservation</h2>
          <form onSubmit={createReservation}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Date d'arrivee</label>
                <input className="form-control" type="date" value={form.date_arrivee} onChange={(event) => setReservationValue('date_arrivee', event.target.value)} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Date de depart</label>
                <input className="form-control" type="date" value={form.date_depart} onChange={(event) => setReservationValue('date_depart', event.target.value)} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Personnes</label>
                <input className="form-control" type="number" min="1" value={form.nombre_personnes} onChange={(event) => setReservationValue('nombre_personnes', event.target.value)} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Chambre</label>
                <select className="form-select" value={form.chambre_id} onChange={(event) => setReservationValue('chambre_id', event.target.value)}>
                  <option value="">Affectation automatique</option>
                  {roomOptions.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.numero} - {room.type} - {room.prix_par_nuit} MAD
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button className="btn btn-primary w-100 d-flex justify-content-center align-items-center gap-2 mt-3">
              <CalendarCheck size={17} />
              Reserver
            </button>
          </form>
        </div>
      )}

      {activeSection === 'profil' && (
        <div className="panel form-panel p-3">
          <span className="section-kicker">Profil</span>
          <h2 className="h5 mb-3">Informations personnelles</h2>
          {profile && (
            <form onSubmit={updateProfile}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Nom</label>
                  <input className="form-control" value={profile.nom || ''} onChange={(event) => setProfileValue('nom', event.target.value)} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Prenom</label>
                  <input className="form-control" value={profile.prenom || ''} onChange={(event) => setProfileValue('prenom', event.target.value)} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Email</label>
                  <input className="form-control" type="email" value={profile.email || ''} onChange={(event) => setProfileValue('email', event.target.value)} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Carte nationale</label>
                  <input className="form-control" value={profile.piece_identite || ''} onChange={(event) => setProfileValue('piece_identite', event.target.value)} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Date de naissance</label>
                  <input className="form-control" type="date" value={profile.date_naissance || ''} onChange={(event) => setProfileValue('date_naissance', event.target.value)} />
                </div>
                <div className="col-12">
                  <label className="form-label">Adresse</label>
                  <textarea className="form-control" rows="2" value={profile.adresse || ''} onChange={(event) => setProfileValue('adresse', event.target.value)} />
                </div>
              </div>
              <div className="d-flex gap-2 mt-3">
                <button className="btn btn-primary d-inline-flex align-items-center gap-2">
                  <Save size={17} />
                  Enregistrer
                </button>
                <button type="button" className="btn btn-outline-danger d-inline-flex align-items-center gap-2" onClick={() => setPendingDelete(true)}>
                  <Trash2 size={17} />
                  Supprimer
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {activeSection === 'reservations' && (
        <div className="panel table-panel p-3">
          <span className="section-kicker">Suivi</span>
          <h2 className="h5 mb-3">Mes reservations</h2>
          <div className="table-responsive app-table-wrap">
            <table className="table app-table align-middle">
              <thead><tr><th>Numero</th><th>Chambre</th><th>Dates</th><th>Statut</th><th className="text-end">Action</th></tr></thead>
              <tbody>
                {reservations.length === 0 && <tr><td colSpan="5" className="text-center text-muted py-4">Aucune reservation</td></tr>}
                {reservations.map((reservation) => (
                  <tr key={reservation.id}>
                    <td>{reservation.numero_reservation}</td>
                    <td>{reservation.chambre?.numero || '-'}</td>
                    <td>{reservation.date_arrivee} au {reservation.date_depart}</td>
                    <td><StatusBadge value={reservation.statut} /></td>
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-icon btn-outline-danger"
                        disabled={['annulee', 'terminee'].includes(String(reservation.statut).toLowerCase())}
                        onClick={() => setPendingCancel(reservation.id)}
                        title="Annuler"
                      >
                        <XCircle size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSection === 'factures' && (
        <div className="panel table-panel p-3">
          <span className="section-kicker">Factures</span>
          <h2 className="h5 mb-3">Mes factures</h2>
          <div className="table-responsive app-table-wrap">
            <table className="table app-table align-middle">
              <thead><tr><th>Reference</th><th>Reservation</th><th>Mode</th><th>Montant</th><th>Statut</th></tr></thead>
              <tbody>
                {factures.length === 0 && <tr><td colSpan="5" className="text-center text-muted py-4">Aucune facture</td></tr>}
                {factures.map((facture) => (
                  <tr key={facture.id}>
                    <td><CreditCard size={16} className="me-2" />{facture.reference}</td>
                    <td>{facture.reservation}</td>
                    <td>{facture.mode}</td>
                    <td>{facture.montant} MAD</td>
                    <td><StatusBadge value={facture.statut} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingCancel)}
        title="Annuler la reservation"
        message="Cette reservation passera au statut annulee."
        confirmLabel="Annuler"
        onCancel={() => setPendingCancel(null)}
        onConfirm={() => cancelReservation(pendingCancel)}
      />
      <ConfirmDialog
        open={pendingDelete}
        title="Supprimer le profil"
        message="Le compte client sera supprime definitivement."
        confirmLabel="Supprimer"
        onCancel={() => setPendingDelete(false)}
        onConfirm={deleteProfile}
      />
    </div>
  );
}
