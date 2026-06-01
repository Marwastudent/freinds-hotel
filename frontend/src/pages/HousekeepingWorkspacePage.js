import { BedDouble, CheckCircle2, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import http from '../api/http';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import { resourceService } from '../services/resourceService';

const chambres = resourceService('/chambres');

export default function HousekeepingWorkspacePage() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [notice, setNotice] = useState(null);

  const load = async () => {
    try {
      const [roomsResponse, tasksResponse] = await Promise.all([
        chambres.list({ per_page: 12 }),
        http.get('/staff-tasks', { params: { assigned_to: user?.id, per_page: 20 } }),
      ]);
      setRooms(roomsResponse.data || []);
      setTasks(tasksResponse.data.data || []);
    } catch (error) {
      setRooms([]);
      setTasks([]);
      setNotice({ type: 'danger', text: 'Impossible de charger les taches de menage.' });
    }
  };

  useEffect(() => {
    if (user?.id) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const completeTask = async (task) => {
    await http.put(`/staff-tasks/${task.id}`, { statut: 'terminee' });
    setNotice({ type: 'success', text: 'Tache terminee. La chambre est remise disponible.' });
    await load();
  };

  const available = rooms.filter((room) => room.statut === 'disponible').length;

  return (
    <div className="page-shell">
      <PageHeader
        title="Espace menage"
        subtitle="Suivi des chambres a preparer, disponibles et occupees."
        kicker="Workspace"
      />

      {notice && <div className={`alert alert-${notice.type}`}>{notice.text}</div>}

      <div className="row g-3 mb-4">
        <div className="col-md-4"><StatCard icon={Sparkles} label="Taches affectees" value={tasks.filter((task) => task.statut !== 'terminee').length} /></div>
        <div className="col-md-4"><StatCard icon={CheckCircle2} label="Disponibles" value={available} /></div>
        <div className="col-md-4"><StatCard icon={BedDouble} label="Total suivi" value={rooms.length} /></div>
      </div>

      <div className="panel table-panel p-3 mb-4">
        <span className="section-kicker">Taches</span>
        <h2 className="h5 mb-3">Mes taches de menage</h2>
        <div className="table-responsive app-table-wrap">
          <table className="table app-table align-middle">
            <thead><tr><th>Tache</th><th>Chambre</th><th>Statut</th><th className="text-end">Action</th></tr></thead>
            <tbody>
              {tasks.length === 0 && <tr><td colSpan="4" className="text-center text-muted py-4">Aucune tache affectee</td></tr>}
              {tasks.map((task) => (
                <tr key={task.id}>
                  <td>{task.titre}</td>
                  <td>{task.chambre?.numero || '-'}</td>
                  <td><StatusBadge value={task.statut} /></td>
                  <td className="text-end">
                    {task.statut !== 'terminee' && (
                      <button className="btn btn-sm btn-outline-success" onClick={() => completeTask(task)}>Terminer</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel p-3">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <span className="section-kicker">Chambres</span>
            <h2 className="h5 mb-0">Etat des chambres</h2>
          </div>
        </div>
        <div className="row g-3">
          {rooms.length === 0 && <div className="col-12 text-center text-muted py-4">Aucune chambre a afficher</div>}
          {rooms.map((room) => (
            <div className="col-sm-6 col-xl-3" key={room.id}>
              <div className="room-card">
                <div className="d-flex justify-content-between align-items-start">
                  <strong>Chambre {room.numero}</strong>
                  <StatusBadge value={room.statut} />
                </div>
                <div className="text-muted small mt-2">{room.type} - {room.capacite} pers.</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
