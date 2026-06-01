import { BedDouble, ClipboardCheck, Wrench } from 'lucide-react';
import { useEffect, useState } from 'react';
import http from '../api/http';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import { resourceService } from '../services/resourceService';

const chambres = resourceService('/chambres');

export default function TechnicianWorkspacePage() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [notice, setNotice] = useState(null);

  const load = async () => {
    try {
      const [roomsResponse, tasksResponse] = await Promise.all([
        chambres.list({ statut: 'en maintenance', per_page: 20 }),
        http.get('/staff-tasks', { params: { assigned_to: user?.id, type: 'maintenance', per_page: 20 } }),
      ]);
      setRooms(roomsResponse.data || []);
      setTasks(tasksResponse.data.data || []);
    } catch (error) {
      setRooms([]);
      setTasks([]);
      setNotice({ type: 'danger', text: 'Impossible de charger les interventions.' });
    }
  };

  useEffect(() => {
    if (user?.id) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const completeTask = async (task) => {
    await http.put(`/staff-tasks/${task.id}`, { statut: 'terminee' });
    setNotice({ type: 'success', text: 'Intervention terminee. La chambre est remise disponible.' });
    await load();
  };

  return (
    <div className="page-shell">
      <PageHeader
        title="Espace technicien"
        subtitle="Maintenance, suivi des chambres bloquees et remise en service."
        kicker="Workspace"
      />

      {notice && <div className={`alert alert-${notice.type}`}>{notice.text}</div>}

      <div className="row g-3 mb-4">
        <div className="col-md-6"><StatCard icon={Wrench} label="Chambres en maintenance" value={rooms.length} /></div>
        <div className="col-md-6"><StatCard icon={ClipboardCheck} label="Taches affectees" value={tasks.filter((task) => task.statut !== 'terminee').length} /></div>
      </div>

      <div className="panel table-panel p-3 mb-4">
        <span className="section-kicker">Taches</span>
        <h2 className="h5 mb-3">Mes interventions</h2>
        <div className="table-responsive app-table-wrap">
          <table className="table app-table align-middle">
            <thead><tr><th>Tache</th><th>Chambre</th><th>Statut</th><th className="text-end">Action</th></tr></thead>
            <tbody>
              {tasks.length === 0 && <tr><td colSpan="4" className="text-muted text-center py-4">Aucune tache affectee</td></tr>}
              {tasks.map((task) => (
                <tr key={task.id}>
                  <td>{task.titre}</td>
                  <td>{task.chambre?.numero || '-'}</td>
                  <td><StatusBadge value={task.statut} /></td>
                  <td className="text-end">
                    {task.statut !== 'terminee' && <button className="btn btn-sm btn-outline-success" onClick={() => completeTask(task)}>Terminer</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel table-panel p-3">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <span className="section-kicker">Interventions</span>
            <h2 className="h5 mb-0">Liste maintenance</h2>
          </div>
        </div>
        <div className="table-responsive app-table-wrap">
          <table className="table app-table align-middle">
            <thead><tr><th>Chambre</th><th>Type</th><th>Capacite</th><th>Statut</th></tr></thead>
            <tbody>
              {rooms.length === 0 && <tr><td colSpan="4" className="text-muted text-center py-4">Aucune chambre en maintenance</td></tr>}
              {rooms.map((room) => (
                <tr key={room.id}>
                  <td><BedDouble size={16} className="me-2" />{room.numero}</td>
                  <td>{room.type}</td>
                  <td>{room.capacite}</td>
                  <td><StatusBadge value={room.statut} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
