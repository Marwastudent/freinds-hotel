import { BedDouble, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const contactItems = [
  { icon: Phone, label: 'Telephone', value: '+212 600 000 000' },
  { icon: Mail, label: 'Email', value: 'contact@freinds-hotel.ma' },
  { icon: MapPin, label: 'Adresse', value: 'Casablanca, Maroc' },
];

export default function ContactPage() {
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
          <p className="home-kicker">Contact</p>
          <h1>Contactez Freinds Hotel.</h1>
          <p className="home-lead">
            Une question sur une chambre, une reservation ou votre arrivee ? Envoyez un message et notre equipe vous repondra rapidement.
          </p>
        </div>
      </section>

      <section className="home-band">
        <div className="container-fluid px-4 px-lg-5">
          <div className="contact-grid">
            <div className="contact-info">
              <p className="home-kicker text-success">Coordonnees</p>
              <h2>Restons en contact.</h2>
              <p className="home-copy">
                Retrouvez-nous pour preparer votre sejour, confirmer une disponibilite ou poser une question avant votre arrivee.
              </p>
              <div className="contact-items">
                {contactItems.map(({ icon: Icon, label, value }) => (
                  <div className="contact-item" key={label}>
                    <Icon size={22} />
                    <div>
                      <strong>{label}</strong>
                      <span>{value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form className="contact-form">
              <div>
                <label className="form-label" htmlFor="contact-name">Nom complet</label>
                <input className="form-control" id="contact-name" type="text" placeholder="Votre nom" />
              </div>
              <div>
                <label className="form-label" htmlFor="contact-email">Email</label>
                <input className="form-control" id="contact-email" type="email" placeholder="vous@example.com" />
              </div>
              <div>
                <label className="form-label" htmlFor="contact-subject">Sujet</label>
                <input className="form-control" id="contact-subject" type="text" placeholder="Objet du message" />
              </div>
              <div>
                <label className="form-label" htmlFor="contact-message">Message</label>
                <textarea className="form-control" id="contact-message" rows="6" placeholder="Votre message" />
              </div>
              <button className="btn btn-primary" type="button">Envoyer le message</button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
