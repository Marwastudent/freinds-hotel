import {
  BarChart3,
  BedDouble,
  Bell,
  CalendarCheck,
  CalendarDays,
  CreditCard,
  AlertTriangle,
  FileText,
  History,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  Tags,
  UserCheck,
  UserCog,
  UserCircle,
  Users,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navSections = [
  {
    label: 'Vue generale',
    links: [
      { to: '/app', label: 'Dashboard', icon: BarChart3, end: true, roles: ['administrateur'] },
      { to: '/app/notifications', label: 'Notifications', icon: Bell, roles: ['administrateur', 'receptionniste', 'chef personnel', 'technicien', 'femme de menage', 'client'] },
    ],
  },
  {
    label: 'Espaces metier',
    links: [
      { to: '/app/client', label: 'Client', icon: UserCircle, roles: ['client'] },
      { to: '/app/reception', label: 'Reception', icon: UserCheck, roles: ['administrateur', 'receptionniste'] },
      { to: '/app/chef-personnel', label: 'Chef personnel', icon: ShieldCheck, roles: ['administrateur', 'chef personnel'] },
      { to: '/app/technicien', label: 'Technicien', icon: Wrench, roles: ['administrateur', 'technicien'] },
      { to: '/app/menage', label: 'Menage', icon: Sparkles, roles: ['administrateur', 'femme de menage'] },
    ],
  },
  {
    label: 'Operations',
    links: [
      { to: '/app/chambres', label: 'Chambres', icon: BedDouble, roles: ['administrateur', 'receptionniste'] },
      { to: '/app/reservations', label: 'Reservations', icon: CalendarCheck, roles: ['administrateur', 'receptionniste'] },
      { to: '/app/calendrier', label: 'Calendrier', icon: CalendarDays, roles: ['administrateur', 'receptionniste'] },
      { to: '/app/clients', label: 'Clients', icon: Users, roles: ['administrateur', 'receptionniste'] },
      { to: '/app/reclamations', label: 'Reclamations', icon: AlertTriangle, roles: ['administrateur', 'receptionniste', 'chef personnel'] },
    ],
  },
  {
    label: 'Finance',
    links: [
      { to: '/app/paiements', label: 'Factures', icon: CreditCard, roles: ['administrateur', 'receptionniste'] },
      { to: '/app/tarifs', label: 'Tarifs', icon: Tags, roles: ['administrateur'] },
      { to: '/app/rapports', label: 'Rapports', icon: FileText, roles: ['administrateur', 'chef personnel', 'receptionniste'] },
    ],
  },
  {
    label: 'Administration',
    links: [
      { to: '/app/personnel', label: 'Personnel', icon: UserCog, roles: ['administrateur', 'chef personnel'] },
      { to: '/app/activite', label: 'Activite', icon: History, roles: ['administrateur', 'chef personnel'] },
      { to: '/app/profil', label: 'Profil', icon: UserCircle, roles: ['administrateur', 'receptionniste', 'chef personnel', 'technicien', 'femme de menage', 'client'] },
    ],
  },
];

export default function AdminLayout() {
  const { user, logout, roles } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const userRoles = roles.length ? roles : ['client'];
  const isAdmin = userRoles.includes('administrateur');
  const isChiefPersonnel = userRoles.includes('chef personnel') && !isAdmin;
  const canSee = (link) => userRoles.includes('administrateur') || link.roles.some((role) => userRoles.includes(role));
  const visibleSections = navSections
    .filter((section) => !(isAdmin && section.label === 'Espaces metier'))
    .filter((section) => !(isChiefPersonnel && section.label === 'Operations'))
    .map((section) => ({ ...section, links: section.links.filter(canSee) }))
    .map((section) => ({
      ...section,
      links: isChiefPersonnel
        ? section.links.filter((link) => !['/app/personnel', '/app/rapports', '/app/activite'].includes(link.to))
        : section.links,
    }))
    .filter((section) => section.links.length > 0);

  const handleLogout = async () => {
    navigate('/', { replace: true });
    await logout();
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark"><BedDouble size={22} /></div>
          <div className="min-w-0">
            <div className="fw-bold text-white">Freinds Hotel</div>
            <small className="text-secondary">Gestion hoteliere</small>
          </div>
          <button className="sidebar-toggle" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label="Menu">
            <Menu size={20} />
          </button>
        </div>

        <div className="sidebar-user">
          <div className="sidebar-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
          <div className="min-w-0">
            <div className="sidebar-user-name">{user?.name || 'Utilisateur'}</div>
            <div className="sidebar-user-role">{userRoles[0] || 'utilisateur'}</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {visibleSections.map((section) => (
            <div className="sidebar-section" key={section.label}>
              <div className="sidebar-section-title">{section.label}</div>
              {section.links.map(({ to, label, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} className="sidebar-link" onClick={() => setMenuOpen(false)}>
                  <Icon size={18} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <button className="topbar-menu" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label="Menu">
            <Menu size={20} />
          </button>
          <div className="topbar-identity">
            <div className="fw-bold">Console {userRoles[0] || 'utilisateur'}</div>
            <small className="text-muted">{user?.email}</small>
          </div>
          <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2" onClick={handleLogout}>
            <LogOut size={16} />
            Deconnexion
          </button>
        </header>
        <section className="content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
