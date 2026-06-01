import {
  ArrowRight,
  BedDouble,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import http from '../api/http';
import { useAuth } from '../context/AuthContext';

const metrics = [
  ['24/7', 'Reception disponible'],
  ['3', 'Categories de chambres'],
  ['Casablanca', 'Adresse centrale'],
];

const roomImages = {
  VIP: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
  Confort: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80',
  Standard: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
};

const featuredRooms = [
  {
    id: 'vip-demo',
    numero: 'VIP-01',
    type: 'VIP',
    prix_par_nuit: 1200,
    capacite: 2,
    nombre_lits: 1,
    etage: 3,
    vue: 'ville',
    image_url: roomImages.VIP,
    description: 'Suite spacieuse avec coin salon, grande literie et ambiance elegante pour un sejour premium.',
    equipements: ['Wi-Fi', 'Climatisation', 'Mini bar', 'TV'],
  },
  {
    id: 'confort-demo',
    numero: 'C-12',
    type: 'Confort',
    prix_par_nuit: 780,
    capacite: 2,
    nombre_lits: 1,
    etage: 2,
    vue: 'jardin',
    image_url: roomImages.Confort,
    description: 'Chambre lumineuse et calme, ideale pour un couple ou un voyage professionnel.',
    equipements: ['Wi-Fi', 'Bureau', 'Douche privee', 'Petit dejeuner'],
  },
  {
    id: 'standard-demo',
    numero: 'S-08',
    type: 'Standard',
    prix_par_nuit: 520,
    capacite: 2,
    nombre_lits: 2,
    etage: 1,
    vue: 'standard',
    image_url: roomImages.Standard,
    description: 'Chambre pratique avec tout le confort essentiel pour une nuit reposante a Casablanca.',
    equipements: ['Wi-Fi', 'TV', 'Rangement', 'Serviettes'],
  },
];

const apiOrigin = (process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api').replace(/\/api\/?$/, '');

const roomImage = (room) => {
  if (room.image_url?.startsWith('/')) {
    return `${apiOrigin}${room.image_url}`;
  }

  return room.image_url || roomImages[room.type] || roomImages.Standard;
};

const reservePath = (user, roomId) => {
  if (!user) {
    return '/login?mode=register';
  }

  return roomId && !String(roomId).includes('demo') ? `/app/client?chambre=${roomId}` : '/app/client';
};

export default function HomePage() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const displayRooms = rooms.length > 0 ? rooms : featuredRooms;

  useEffect(() => {
    http.get('/public/chambres', { params: { per_page: 12 } })
      .then((response) => setRooms(response.data.data || []))
      .catch(() => setRooms([]));
  }, []);

  return (
    <main className="home-page">
      <section className="home-hero home-hero-pro">
        <nav className="home-nav">
          <Link className="home-brand" to="/">
            <span className="brand-mark text-white"><BedDouble size={22} /></span>
            <span>Freinds Hotel</span>
          </Link>
          <div className="d-flex gap-2">
            <Link className="btn btn-outline-light btn-sm" to="/a-propos">A propos</Link>
            <Link className="btn btn-outline-light btn-sm" to="/contact">Contact</Link>
            {user && <Link className="btn btn-outline-light btn-sm" to="/app">Console</Link>}
            <Link className="btn btn-light btn-sm" to="/login">Connexion</Link>
            {!user && <Link className="btn btn-outline-light btn-sm" to="/login?mode=register">Inscription</Link>}
          </div>
        </nav>

        <div className="home-hero-grid">
          <div className="home-hero-content">
            <p className="home-kicker">Bienvenue a Casablanca</p>
            <h1>Freinds Hotel</h1>
            <p className="home-lead">
              Un sejour calme et confortable avec des chambres soignees, une reception disponible et des espaces penses pour se reposer apres une journee en ville.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Link className="btn btn-primary btn-lg d-inline-flex align-items-center gap-2" to={user ? '/app' : '/login'}>
                Reserver une chambre
                <ArrowRight size={18} />
              </Link>
              <a className="btn btn-outline-light btn-lg" href="#chambres">Voir les chambres</a>
            </div>
          </div>

        </div>
      </section>

      <section className="home-metrics-band">
        {metrics.map(([value, label]) => (
          <div className="home-metric-item" key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </section>

      <section className="home-band" id="chambres">
        <div className="container-fluid px-4 px-lg-5">
          <div className="home-section-heading">
            <p className="home-kicker text-success">Chambres disponibles</p>
            <h2>Choisissez votre chambre</h2>
            <p className="home-copy">Comparez les chambres disponibles avec image, prix, capacite et details utiles avant de faire votre reservation.</p>
          </div>
          <div className="row g-3">
            {displayRooms.map((room) => (
              <div className="col-md-6 col-xl-4" key={room.id}>
                <div className="home-room-card">
                  <div className="home-room-media">
                    <img
                      src={roomImage(room)}
                      alt={`Chambre ${room.numero}`}
                      onError={(event) => {
                        event.currentTarget.src = roomImages[room.type] || roomImages.Standard;
                      }}
                    />
                    <span>{room.type}</span>
                  </div>
                  <div className="home-room-body">
                    <div className="home-room-title">
                      <div>
                        <p className="home-kicker text-success mb-1">Chambre {room.numero}</p>
                        <h3>{room.type}</h3>
                      </div>
                      <strong>{room.prix_par_nuit} MAD</strong>
                    </div>
                    <p>{room.description || `${room.type} pour ${room.capacite} personne(s), etage ${room.etage}.`}</p>
                    <div className="home-room-details">
                      <span>{room.capacite} personne(s)</span>
                      <span>{room.nombre_lits} lit(s)</span>
                      <span>Etage {room.etage || '-'}</span>
                      <span>Vue {room.vue || 'standard'}</span>
                    </div>
                    {Array.isArray(room.equipements) && room.equipements.length > 0 && (
                      <div className="home-room-tags">
                        {room.equipements.slice(0, 4).map((item) => <span key={item}>{item}</span>)}
                      </div>
                    )}
                    <Link className="btn btn-primary w-100 d-inline-flex align-items-center justify-content-center gap-2" to={reservePath(user, room.id)}>
                      Reserver cette chambre
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="home-band home-band-muted">
        <div className="container-fluid px-4 px-lg-5">
          <div className="home-section-heading">
            <p className="home-kicker text-success">Experience</p>
            <h2>Un accueil simple, propre et chaleureux.</h2>
            <p className="home-copy">Freinds Hotel met l'essentiel au premier plan: chambres confortables, service attentif et reservation facile.</p>
          </div>
          <div className="home-role-grid">
            <div className="home-role">
              <BedDouble size={22} />
              <strong>Chambres confortables</strong>
              <span>Literie soignee, equipements essentiels et espaces lumineux.</span>
            </div>
            <div className="home-role">
              <Sparkles size={22} />
              <strong>Menage suivi</strong>
              <span>Des chambres preparees avec attention avant chaque arrivee.</span>
            </div>
            <div className="home-role">
              <ArrowRight size={22} />
              <strong>Reservation rapide</strong>
              <span>Un parcours clair pour consulter les disponibilites et reserver.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-cta-band">
        <div>
          <p className="home-kicker text-success">Votre sejour</p>
          <h2>Reservez votre prochaine nuit chez Freinds Hotel.</h2>
        </div>
        <Link className="btn btn-primary btn-lg d-inline-flex align-items-center gap-2" to={user ? '/app' : '/login'}>
          Reserver maintenant
          <ArrowRight size={18} />
        </Link>
      </section>

      <footer className="home-footer">
        <div>
          <Link className="home-brand" to="/">
            <span className="brand-mark text-white"><BedDouble size={22} /></span>
            <span>Freinds Hotel</span>
          </Link>
          <p>Chambres confortables, reception disponible et reservation simple a Casablanca.</p>
        </div>
        <div className="home-footer-links">
          <Link to="/a-propos">A propos</Link>
          <Link to="/contact">Contact</Link>
          <a href="#chambres">Chambres</a>
          <Link to={reservePath(user)}>Reserver</Link>
        </div>
        <div className="home-footer-contact">
          <span>contact@freinds-hotel.ma</span>
          <span>+212 600 000 000</span>
          <span>Casablanca, Maroc</span>
        </div>
      </footer>
    </main>
  );
}
