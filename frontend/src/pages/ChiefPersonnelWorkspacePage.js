import { AlertTriangle, BedDouble, ClipboardList, Edit3, RefreshCw, Save, Send, Sparkles, Trash2, UserCog, Users, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import http from '../api/http';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { displayLabel } from '../utils/labels';

const emptyTask = { type: 'menage', chambre_id: '', assigned_to: '', description: '' };
const emptyPersonnel = { name: '', email: '', password: '', role_id: '' };
const rows = (response) => response.data.data || [];
const staffRoleLabel = (user) => (user.roles || []).map((role) => role.name).join(', ');
const staffOptionLabel = (user) => `${user.name} - ${staffRoleLabel(user) || 'Personnel'}`;

export default function ChiefPersonnelWorkspacePage() {
  const [activeSection, setActiveSection] = useState('chambres');
  const [roles, setRoles] = useState([]);
  const [housekeepers, setHousekeepers] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [reclamations, setReclamations] = useState([]);
  const [taskForm, setTaskForm] = useState(emptyTask);
  const [personnelForm, setPersonnelForm] = useState(emptyPersonnel);
  const [editingPersonnel, setEditingPersonnel] = useState(null);
  const [assigningReclamation, setAssigningReclamation] = useState(null);
  const [notice, setNotice] = useState(null);

  const cleaningRooms = useMemo(() => rooms.filter((room) => room.statut === 'en menage'), [rooms]);
  const maintenanceRooms = useMemo(() => rooms.filter((room) => room.statut === 'en maintenance'), [rooms]);
  const availableRooms = useMemo(() => rooms.filter((room) => room.statut === 'disponible'), [rooms]);
  const unavailableForCleaningRooms = useMemo(() => rooms.filter((room) => !['disponible', 'en menage'].includes(room.statut)), [rooms]);
  const openCleaningTaskRoomIds = useMemo(() => new Set(
    tasks
      .filter((task) => task.type === 'menage' && task.statut !== 'terminee' && task.chambre?.id)
      .map((task) => task.chambre.id),
  ), [tasks]);
  const taskRooms = taskForm.type === 'maintenance' ? maintenanceRooms : cleaningRooms;
  const assignableStaff = taskForm.type === 'maintenance' ? technicians : housekeepers;
  const openReclamations = reclamations.filter((item) => item.statut !== 'resolue').length;

  const load = async () => {
    setNotice(null);
    try {
      const [rolesResponse, housekeepersResponse, techniciansResponse, roomsResponse, tasksResponse, reclamationsResponse] = await Promise.all([
        http.get('/personnel/roles'),
        http.get('/personnel', { params: { role: 'femme de menage', per_page: 100 } }),
        http.get('/personnel', { params: { role: 'technicien', per_page: 100 } }),
        http.get('/chambres', { params: { per_page: 100 } }),
        http.get('/staff-tasks', { params: { per_page: 100 } }),
        http.get('/reclamations', { params: { per_page: 100 } }),
      ]);

      setRoles(rows(rolesResponse));
      setHousekeepers(rows(housekeepersResponse));
      setTechnicians(rows(techniciansResponse));
      setRooms(rows(roomsResponse));
      setTasks(rows(tasksResponse));
      setReclamations(rows(reclamationsResponse));
    } catch (error) {
      setNotice({ type: 'danger', text: 'Impossible de charger l espace chef personnel.' });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const setTaskValue = (name, value) => {
    setTaskForm((current) => ({
      ...current,
      [name]: value,
      ...(name === 'type' ? { chambre_id: '', assigned_to: '' } : {}),
    }));
  };
  const setPersonnelValue = (name, value) => setPersonnelForm((current) => ({ ...current, [name]: value }));

  const createTask = async (event) => {
    event.preventDefault();
    const room = taskRooms.find((item) => String(item.id) === String(taskForm.chambre_id));
    const typeLabel = taskForm.type === 'maintenance' ? 'Maintenance' : 'Menage';

    try {
      await http.post('/staff-tasks', {
        type: taskForm.type,
        titre: room ? `${typeLabel} chambre ${room.numero}` : `Tache ${typeLabel.toLowerCase()}`,
        description: taskForm.description || (taskForm.type === 'maintenance' ? 'Intervention technique a effectuer.' : 'Preparer la chambre apres check-out.'),
        chambre_id: taskForm.chambre_id || undefined,
        assigned_to: taskForm.assigned_to || undefined,
        statut: 'a faire',
        priorite: taskForm.type === 'maintenance' ? 'haute' : 'normale',
      });
      setTaskForm(emptyTask);
      setNotice({ type: 'success', text: 'Tache affectee au personnel.' });
      await load();
    } catch (error) {
      setNotice({ type: 'danger', text: error.response?.data?.message || 'Impossible d affecter la tache.' });
    }
  };

  const updateTaskStatus = async (task, statut) => {
    try {
      await http.put(`/staff-tasks/${task.id}`, { statut });
      setNotice({ type: 'success', text: 'Tache mise a jour.' });
      await load();
    } catch (error) {
      setNotice({ type: 'danger', text: error.response?.data?.message || 'Impossible de mettre a jour la tache.' });
    }
  };

  const updateReclamationStatus = async (reclamation, statut) => {
    try {
      await http.put(`/reclamations/${reclamation.id}`, { statut });
      setNotice({ type: 'success', text: 'Reclamation mise a jour.' });
      await load();
    } catch (error) {
      setNotice({ type: 'danger', text: error.response?.data?.message || 'Impossible de mettre a jour la reclamation.' });
    }
  };

  const assignReclamation = async (reclamation, userId) => {
    if (!userId) return;

    const staff = [...housekeepers, ...technicians].find((user) => String(user.id) === String(userId));
    const isTechnician = staff?.roles?.some((role) => role.slug === 'technicien');

    try {
      await http.post('/staff-tasks', {
        type: isTechnician ? 'maintenance' : 'menage',
        titre: `Reclamation: ${reclamation.sujet}`,
        description: reclamation.description || 'Reclamation a traiter.',
        chambre_id: reclamation.chambre_id || undefined,
        assigned_to: userId,
        statut: 'a faire',
        priorite: reclamation.priorite || 'normale',
      });
      await http.put(`/reclamations/${reclamation.id}`, {
        assigned_to: userId,
        statut: 'en cours',
      });
      setAssigningReclamation(null);
      setNotice({ type: 'success', text: 'Reclamation affectee au personnel.' });
      await load();
    } catch (error) {
      setNotice({ type: 'danger', text: error.response?.data?.message || 'Impossible d affecter la reclamation.' });
    }
  };

  const resetPersonnelForm = () => {
    setEditingPersonnel(null);
    setPersonnelForm(emptyPersonnel);
  };

  const editPersonnel = (person) => {
    const role = (person.roles || []).find((item) => ['femme de menage', 'technicien'].includes(item.slug));
    setEditingPersonnel(person);
    setPersonnelForm({
      name: person.name || '',
      email: person.email || '',
      password: '',
      role_id: role?.id || '',
    });
  };

  const savePersonnel = async (event) => {
    event.preventDefault();
    setNotice(null);

    const payload = {
      name: personnelForm.name,
      email: personnelForm.email,
      role_ids: personnelForm.role_id ? [Number(personnelForm.role_id)] : [],
      ...(personnelForm.password ? { password: personnelForm.password } : {}),
    };

    try {
      if (editingPersonnel) {
        await http.put(`/personnel/${editingPersonnel.id}`, payload);
        setNotice({ type: 'success', text: 'Personnel modifie.' });
      } else {
        await http.post('/personnel', payload);
        setNotice({ type: 'success', text: 'Personnel ajoute.' });
      }
      resetPersonnelForm();
      await load();
    } catch (error) {
      setNotice({ type: 'danger', text: error.response?.data?.message || 'Impossible d enregistrer le personnel.' });
    }
  };

  const deletePersonnel = async (person) => {
    setNotice(null);
    try {
      await http.delete(`/personnel/${person.id}`);
      setNotice({ type: 'success', text: 'Personnel supprime.' });
      await load();
    } catch (error) {
      setNotice({ type: 'danger', text: error.response?.data?.message || 'Impossible de supprimer le personnel.' });
    }
  };

  const prepareCleaningTask = (room) => {
    setTaskForm({
      type: 'menage',
      chambre_id: room.id,
      assigned_to: '',
      description: 'Preparer la chambre apres check-out.',
    });
    setActiveSection('taches');
  };

  const cleaningAvailability = (room) => {
    if (room.statut === 'en menage') {
      return openCleaningTaskRoomIds.has(room.id) ? 'Tache deja creee' : 'A affecter au menage';
    }

    if (room.statut === 'disponible') {
      return 'Deja disponible';
    }

    if (room.statut === 'occupee') {
      return 'Non disponible';
    }

    if (room.statut === 'en maintenance') {
      return 'Maintenance';
    }

    return 'Non disponible';
  };

  return (
    <div className="page-shell">
      <PageHeader
        title="Espace chef personnel"
        subtitle="Personnel, taches menage/maintenance et reclamations de la reception."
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
        <div className="col-md-6 col-xl"><StatCard icon={Users} label="Personnel gere" value={housekeepers.length + technicians.length} /></div>
        <div className="col-md-6 col-xl"><StatCard icon={Sparkles} label="A nettoyer" value={cleaningRooms.length} /></div>
        <div className="col-md-6 col-xl"><StatCard icon={BedDouble} label="Disponibles" value={availableRooms.length} /></div>
        <div className="col-md-6 col-xl"><StatCard icon={BedDouble} label="Non dispo menage" value={unavailableForCleaningRooms.length} /></div>
        <div className="col-md-6 col-xl"><StatCard icon={AlertTriangle} label="Reclamations ouvertes" value={openReclamations} /></div>
      </div>

      <div className="client-section-nav panel p-2 mb-4" role="tablist" aria-label="Fonctionnalites chef personnel">
        {[
          ['taches', ClipboardList, 'Taches'],
          ['chambres', BedDouble, 'Chambres'],
          ['reclamations', AlertTriangle, 'Reclamations'],
          ['personnel', UserCog, 'Personnel'],
        ].map(([key, Icon, label]) => (
          <button key={key} type="button" className={`client-section-tab ${activeSection === key ? 'active' : ''}`} onClick={() => setActiveSection(key)}>
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {activeSection === 'taches' && (
        <div className="row g-4 align-items-start">
          <div className="col-xl-5">
            <div className="panel form-panel p-3">
              <span className="section-kicker">Affectation</span>
              <h2 className="h5 mb-3">Nouvelle tache</h2>
              <form onSubmit={createTask}>
                <div className="mb-3">
                  <label className="form-label">Type de tache</label>
                  <select className="form-select" value={taskForm.type} onChange={(event) => setTaskValue('type', event.target.value)}>
                    <option value="menage">Menage</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Chambre</label>
                  <select className="form-select" value={taskForm.chambre_id} onChange={(event) => setTaskValue('chambre_id', event.target.value)} required>
                    <option value="">Choisir une chambre</option>
                    {taskRooms.map((room) => (
                      <option key={room.id} value={room.id}>Chambre {room.numero} - {room.type}</option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">{taskForm.type === 'maintenance' ? 'Technicien' : 'Femme de menage'}</label>
                  <select className="form-select" value={taskForm.assigned_to} onChange={(event) => setTaskValue('assigned_to', event.target.value)} required>
                    <option value="">Affecter a</option>
                    {assignableStaff.map((user) => (
                      <option key={user.id} value={user.id}>{staffOptionLabel(user)}</option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Instruction</label>
                  <textarea className="form-control" rows="3" value={taskForm.description} onChange={(event) => setTaskValue('description', event.target.value)} />
                </div>
                <button className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2">
                  <Send size={17} />
                  Affecter
                </button>
              </form>
            </div>
          </div>

          <div className="col-xl-7">
            <div className="panel table-panel p-3">
              <span className="section-kicker">Suivi</span>
              <h2 className="h5 mb-3">Taches affectees</h2>
              <div className="table-responsive app-table-wrap">
                <table className="table app-table align-middle">
                  <thead><tr><th>Type</th><th>Tache</th><th>Chambre</th><th>Affectee a</th><th>Statut</th><th className="text-end">Action</th></tr></thead>
                  <tbody>
                    {tasks.length === 0 && <tr><td colSpan="6" className="text-center text-muted py-4">Aucune tache</td></tr>}
                    {tasks.map((task) => (
                      <tr key={task.id}>
                        <td>{displayLabel(task.type)}</td>
                        <td>{task.titre}</td>
                        <td>{task.chambre?.numero || '-'}</td>
                        <td>{task.assigned_to?.name || '-'}</td>
                        <td><StatusBadge value={task.statut} /></td>
                        <td className="text-end">
                          {task.statut !== 'terminee' && <button className="btn btn-sm btn-outline-success" onClick={() => updateTaskStatus(task, 'terminee')}>Terminer</button>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSection === 'chambres' && (
        <div className="panel table-panel p-3">
          <span className="section-kicker">Suivi menage</span>
          <h2 className="h5 mb-3">Disponibilite des chambres pour le menage</h2>
          <div className="table-responsive app-table-wrap">
            <table className="table app-table align-middle">
              <thead><tr><th>Chambre</th><th>Type</th><th>Etage</th><th>Statut</th><th>Menage</th><th className="text-end">Action</th></tr></thead>
              <tbody>
                {rooms.length === 0 && <tr><td colSpan="6" className="text-center text-muted py-4">Aucune chambre</td></tr>}
                {rooms.map((room) => (
                  <tr key={room.id}>
                    <td>Chambre {room.numero}</td>
                    <td>{room.type}</td>
                    <td>{room.etage || '-'}</td>
                    <td><StatusBadge value={room.statut} /></td>
                    <td>{cleaningAvailability(room)}</td>
                    <td className="text-end">
                      {room.statut === 'en menage' && !openCleaningTaskRoomIds.has(room.id) && (
                        <button className="btn btn-sm btn-outline-primary" type="button" onClick={() => prepareCleaningTask(room)}>
                          Affecter menage
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSection === 'reclamations' && (
        <div className="panel table-panel p-3">
          <span className="section-kicker">Reception</span>
          <h2 className="h5 mb-3">Reclamations recues</h2>
          <div className="table-responsive app-table-wrap">
            <table className="table app-table align-middle">
              <thead><tr><th>Sujet</th><th>Envoyee par</th><th>Affectee a</th><th>Priorite</th><th>Statut</th><th className="text-end">Action</th></tr></thead>
              <tbody>
                {reclamations.length === 0 && <tr><td colSpan="6" className="text-center text-muted py-4">Aucune reclamation</td></tr>}
                {reclamations.map((reclamation) => (
                  <tr key={reclamation.id}>
                    <td>{reclamation.sujet}<div className="text-muted small">{reclamation.description}</div></td>
                    <td>{reclamation.created_by?.name || '-'}</td>
                    <td>{reclamation.assigned_to?.name || '-'}</td>
                    <td>{displayLabel(reclamation.priorite)}</td>
                    <td><StatusBadge value={reclamation.statut} /></td>
                    <td className="text-end">
                      {reclamation.statut !== 'resolue' && assigningReclamation === reclamation.id ? (
                        <div className="d-flex justify-content-end gap-1">
                          <select className="form-select form-select-sm" style={{ maxWidth: 190 }} defaultValue="" onChange={(event) => assignReclamation(reclamation, event.target.value)}>
                            <option value="">Choisir personnel</option>
                            {[...housekeepers, ...technicians].map((user) => (
                              <option key={user.id} value={user.id}>{staffOptionLabel(user)}</option>
                            ))}
                          </select>
                          <button className="btn btn-sm btn-outline-secondary" onClick={() => setAssigningReclamation(null)}>Annuler</button>
                        </div>
                      ) : reclamation.statut !== 'resolue' && (
                        <div className="d-flex justify-content-end gap-1">
                          <button className="btn btn-sm btn-outline-primary" onClick={() => setAssigningReclamation(reclamation.id)}>Affecter</button>
                          <button className="btn btn-sm btn-outline-secondary" onClick={() => updateReclamationStatus(reclamation, 'en cours')}>Traiter</button>
                          <button className="btn btn-sm btn-outline-success" onClick={() => updateReclamationStatus(reclamation, 'resolue')}>Resoudre</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSection === 'personnel' && (
        <div className="row g-4 align-items-start">
          <div className="col-xl-5">
            <div className="panel form-panel p-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <span className="section-kicker">Formulaire</span>
                  <h2 className="h5 mb-0">{editingPersonnel ? 'Modifier personnel' : 'Ajouter personnel'}</h2>
                </div>
                {editingPersonnel && (
                  <button className="btn btn-sm btn-outline-secondary" type="button" onClick={resetPersonnelForm}>
                    <X size={15} />
                  </button>
                )}
              </div>
              <form onSubmit={savePersonnel}>
                <div className="mb-3">
                  <label className="form-label">Nom complet</label>
                  <input className="form-control" value={personnelForm.name} onChange={(event) => setPersonnelValue('name', event.target.value)} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input className="form-control" type="email" value={personnelForm.email} onChange={(event) => setPersonnelValue('email', event.target.value)} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Mot de passe</label>
                  <input
                    className="form-control"
                    type="password"
                    value={personnelForm.password}
                    onChange={(event) => setPersonnelValue('password', event.target.value)}
                    required={!editingPersonnel}
                    placeholder={editingPersonnel ? 'Laisser vide pour ne pas changer' : ''}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Role</label>
                  <select className="form-select" value={personnelForm.role_id} onChange={(event) => setPersonnelValue('role_id', event.target.value)} required>
                    <option value="">Selectionner</option>
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>{role.name}</option>
                    ))}
                  </select>
                </div>
                <button className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2">
                  <Save size={17} />
                  {editingPersonnel ? 'Enregistrer' : 'Ajouter'}
                </button>
              </form>
            </div>
          </div>

          <div className="col-xl-7">
            <div className="panel table-panel p-3">
              <span className="section-kicker">Equipe operationnelle</span>
              <h2 className="h5 mb-3">Femmes de menage et techniciens</h2>
              <div className="table-responsive app-table-wrap">
                <table className="table app-table align-middle">
                  <thead><tr><th>Nom</th><th>Email</th><th>Role</th><th className="text-end">Action</th></tr></thead>
                  <tbody>
                    {[...housekeepers, ...technicians].map((user) => (
                      <tr key={user.id}>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>{(user.roles || []).map((role) => role.name).join(', ')}</td>
                        <td className="text-end">
                          <div className="d-flex justify-content-end gap-1">
                            <button className="btn btn-sm btn-icon btn-outline-secondary" type="button" onClick={() => editPersonnel(user)} title="Modifier">
                              <Edit3 size={15} />
                            </button>
                            <button className="btn btn-sm btn-icon btn-outline-danger" type="button" onClick={() => deletePersonnel(user)} title="Supprimer">
                              <Trash2 size={15} />
                            </button>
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
      )}
    </div>
  );
}
