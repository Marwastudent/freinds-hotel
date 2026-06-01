import { Save, UserCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/resourceService';

export default function ProfilePage() {
  const { setCurrentUser } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', current_password: '', password: '', password_confirmation: '' });
  const [roles, setRoles] = useState([]);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    profileService.get().then((user) => {
      setForm((current) => ({ ...current, name: user.name, email: user.email }));
      setRoles(user.roles || []);
    }).catch(() => setRoles([]));
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setNotice(null);

    try {
      const user = await profileService.update(form);
      setCurrentUser(user);
      setRoles(user.roles || []);
      setForm((current) => ({ ...current, current_password: '', password: '', password_confirmation: '' }));
      setNotice({ type: 'success', text: 'Profil mis a jour.' });
    } catch (error) {
      setNotice({ type: 'danger', text: error.response?.data?.message || 'Impossible de mettre a jour le profil.' });
    }
  };

  return (
    <div className="page-shell">
      <PageHeader title="Mon profil" subtitle="Informations du compte, roles et mot de passe." kicker="Compte" />

      <div className="row g-4">
        <div className="col-xl-7">
          <div className="panel p-3">
            <span className="section-kicker">Identite</span>
            <h2 className="h5 mb-3">Informations personnelles</h2>
            {notice && <div className={`alert alert-${notice.type}`}>{notice.text}</div>}
            <form onSubmit={submit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Nom</label>
                  <input className="form-control" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Email</label>
                  <input className="form-control" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Mot de passe actuel</label>
                  <input className="form-control" type="password" value={form.current_password} onChange={(event) => setForm({ ...form, current_password: event.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Nouveau mot de passe</label>
                  <input className="form-control" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Confirmation</label>
                  <input className="form-control" type="password" value={form.password_confirmation} onChange={(event) => setForm({ ...form, password_confirmation: event.target.value })} />
                </div>
              </div>
              <button className="btn btn-primary d-inline-flex align-items-center gap-2 mt-3">
                <Save size={17} />
                Enregistrer
              </button>
            </form>
          </div>
        </div>
        <div className="col-xl-5">
          <div className="panel action-panel p-3">
            <UserCircle className="mb-3" />
            <h2 className="h5">Roles actifs</h2>
            <div className="d-flex flex-wrap gap-2 mt-3">
              {roles.map((role) => <span className="status-pill success" key={role.id}>{role.name}</span>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
