import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { BedDouble, LockKeyhole } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import http from '../api/http';

export default function LoginPage() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({
    name: '',
    nom: '',
    prenom: '',
    piece_identite: '',
    date_naissance: '',
    adresse: '',
    email: initialMode === 'register' ? '' : 'admin@hotel.test',
    password: initialMode === 'register' ? '' : 'password',
    password_confirmation: initialMode === 'register' ? '' : 'password',
  });
  const [errors, setErrors] = useState({});

  if (user) return <Navigate to="/app" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setErrors({});
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        await register({ ...form, name: `${form.prenom} ${form.nom}`.trim() });
      }
      navigate('/app');
    } catch (error) {
      setErrors(error.response?.data?.errors || { email: ['Connexion impossible.'] });
    }
  };

  const forgotPassword = async () => {
    setErrors({});
    try {
      await http.post('/auth/forgot-password', { email: form.email });
      setErrors({ email: ['Si le compte existe, un lien de reinitialisation a ete envoye.'] });
    } catch (error) {
      setErrors(error.response?.data?.errors || { email: ['Demande impossible pour le moment.'] });
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-panel">
        <div className="d-flex align-items-center gap-3 mb-4">
          <div className="brand-mark text-white"><BedDouble size={22} /></div>
          <div>
            <h1 className="h4 mb-0">Freinds Hotel</h1>
            <small className="text-muted">Acces securise</small>
          </div>
        </div>

        <div className="btn-group w-100 mb-4">
          <button className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setMode('login')}>Connexion</button>
          <button className={`btn ${mode === 'register' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setMode('register')}>Inscription</button>
        </div>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label">Nom</label>
                <input className={`form-control ${errors.nom ? 'is-invalid' : ''}`} value={form.nom} onChange={(event) => setForm({ ...form, nom: event.target.value })} />
                {errors.nom && <div className="invalid-feedback">{errors.nom[0]}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label">Prenom</label>
                <input className={`form-control ${errors.prenom ? 'is-invalid' : ''}`} value={form.prenom} onChange={(event) => setForm({ ...form, prenom: event.target.value })} />
                {errors.prenom && <div className="invalid-feedback">{errors.prenom[0]}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label">Carte nationale</label>
                <input className={`form-control ${errors.piece_identite ? 'is-invalid' : ''}`} value={form.piece_identite} onChange={(event) => setForm({ ...form, piece_identite: event.target.value })} />
                {errors.piece_identite && <div className="invalid-feedback">{errors.piece_identite[0]}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label">Date de naissance</label>
                <input type="date" className={`form-control ${errors.date_naissance ? 'is-invalid' : ''}`} value={form.date_naissance} onChange={(event) => setForm({ ...form, date_naissance: event.target.value })} />
                {errors.date_naissance && <div className="invalid-feedback">{errors.date_naissance[0]}</div>}
              </div>
              <div className="col-12">
                <label className="form-label">Adresse</label>
                <textarea className="form-control" rows="2" value={form.adresse} onChange={(event) => setForm({ ...form, adresse: event.target.value })} />
              </div>
            </div>
          )}
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input className={`form-control ${errors.email ? 'is-invalid' : ''}`} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            {errors.email && <div className="invalid-feedback">{errors.email[0]}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">Mot de passe</label>
            <input type="password" className="form-control" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          </div>
          {mode === 'register' && (
            <div className="mb-3">
              <label className="form-label">Confirmation</label>
              <input type="password" className="form-control" value={form.password_confirmation} onChange={(event) => setForm({ ...form, password_confirmation: event.target.value })} />
            </div>
          )}
          <button className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2">
            <LockKeyhole size={17} />
            {mode === 'login' ? 'Se connecter' : 'Creer le compte'}
          </button>
          {mode === 'login' && (
            <button type="button" className="btn btn-link w-100 mt-2" onClick={forgotPassword}>
              Mot de passe oublie
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
