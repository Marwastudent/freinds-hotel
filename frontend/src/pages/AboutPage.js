import { BedDouble, CheckCircle2, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const values = [
  { icon: Users, title: 'Accueil attentif', text: 'Une equipe disponible pour accompagner les arrivees, les demandes et les departs.' },
  { icon: ShieldCheck, title: 'Sejour rassurant', text: 'Des informations claires, des reservations suivies et un service organise.' },
  { icon: Sparkles, title: 'Chambres preparees', text: 'Chaque chambre est verifiee pour garantir proprete, confort et tranquillite.' },
];

const highlights = [
  'Chambres confortables avec details utiles pour choisir facilement.',
  'Reservation simple pour les clients et visiteurs.',
  'Suivi du menage et de la maintenance pour garder les chambres pretes.',
];

export default function AboutPage() {
  const { user } = useAuth();

  return (
    <main className="home-page public-page">
      <nav className="home-nav public-nav">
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

      <section className="public-hero">
        <div>
          <p className="home-kicker">A propos</p>
          <h1>Un hotel pense pour les visiteurs qui cherchent confort et simplicite.</h1>
          <p className="home-lead">
            Freinds Hotel accueille les voyageurs dans des chambres soignees, avec un service attentif et une reservation simple.
          </p>
        </div>
      </section>

      <section className="home-band">
        <div className="container-fluid px-4 px-lg-5">
          <div className="public-split">
            <div>
              <p className="home-kicker text-success">Notre approche</p>
              <h2>Moins de friction, plus de visibilite.</h2>
              <p className="home-copy">
                Notre equipe suit les arrivees, les departs, la preparation des chambres et les demandes clients pour offrir un sejour fluide.
              </p>
            </div>
            <div className="public-list">
              {highlights.map((item) => (
                <div className="public-list-item" key={item}>
                  <CheckCircle2 size={20} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="row g-3 mt-4">
            {values.map(({ icon: Icon, title, text }) => (
              <div className="col-md-4" key={title}>
                <div className="home-feature">
                  <Icon size={24} />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
