import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '../context/AuthContext';
import ActivityPage from '../pages/ActivityPage';
import AdminLayout from '../layouts/AdminLayout';
import AboutPage from '../pages/AboutPage';
import ChiefPersonnelWorkspacePage from '../pages/ChiefPersonnelWorkspacePage';
import ClientsPage from '../pages/ClientsPage';
import ClientWorkspacePage from '../pages/ClientWorkspacePage';
import ContactPage from '../pages/ContactPage';
import DashboardPage from '../pages/DashboardPage';
import HousekeepingWorkspacePage from '../pages/HousekeepingWorkspacePage';
import HomePage from '../pages/HomePage';
import LoginPage from '../pages/LoginPage';
import PaiementsPage from '../pages/PaiementsPage';
import PersonnelPage from '../pages/PersonnelPage';
import ProfilePage from '../pages/ProfilePage';
import ReclamationsPage from '../pages/ReclamationsPage';
import RapportsPage from '../pages/RapportsPage';
import ReceptionWorkspacePage from '../pages/ReceptionWorkspacePage';
import ReservationsPage from '../pages/ReservationsPage';
import ReservationCalendarPage from '../pages/ReservationCalendarPage';
import TarifsPage from '../pages/TarifsPage';
import ChambresPage from '../pages/ChambresPage';
import TechnicianWorkspacePage from '../pages/TechnicianWorkspacePage';
import NotificationsPage from '../pages/NotificationsPage';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="auth-shell"><div className="auth-panel">Chargement...</div></div>;
  }

  return user ? children : <Navigate to="/login" replace />;
}

function RoleRoute({ allowed, children }) {
  const { roles } = useAuth();
  const userRoles = roles.length ? roles : ['client'];
  const canAccess = userRoles.includes('administrateur') || allowed.some((role) => userRoles.includes(role));

  return canAccess ? children : <Navigate to="/app" replace />;
}

function RoleHome() {
  const { roles } = useAuth();
  const userRoles = roles.length ? roles : ['client'];

  if (userRoles.includes('administrateur')) {
    return <DashboardPage />;
  }

  if (userRoles.includes('client')) {
    return <Navigate to="/app/client" replace />;
  }

  if (userRoles.includes('receptionniste')) {
    return <Navigate to="/app/reception" replace />;
  }

  if (userRoles.includes('chef personnel')) {
    return <Navigate to="/app/chef-personnel" replace />;
  }

  if (userRoles.includes('technicien')) {
    return <Navigate to="/app/technicien" replace />;
  }

  if (userRoles.includes('femme de menage')) {
    return <Navigate to="/app/menage" replace />;
  }

  return <ProfilePage />;
}

export default function AppRoutes() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/a-propos" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/app" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
            <Route index element={<RoleHome />} />
            <Route path="client" element={<RoleRoute allowed={['client']}><ClientWorkspacePage /></RoleRoute>} />
            <Route path="reception" element={<RoleRoute allowed={['receptionniste']}><ReceptionWorkspacePage /></RoleRoute>} />
            <Route path="chef-personnel" element={<RoleRoute allowed={['chef personnel']}><ChiefPersonnelWorkspacePage /></RoleRoute>} />
            <Route path="technicien" element={<RoleRoute allowed={['technicien']}><TechnicianWorkspacePage /></RoleRoute>} />
            <Route path="menage" element={<RoleRoute allowed={['femme de menage']}><HousekeepingWorkspacePage /></RoleRoute>} />
            <Route path="chambres" element={<RoleRoute allowed={['receptionniste']}><ChambresPage /></RoleRoute>} />
            <Route path="reservations" element={<RoleRoute allowed={['receptionniste']}><ReservationsPage /></RoleRoute>} />
            <Route path="clients" element={<RoleRoute allowed={['receptionniste']}><ClientsPage /></RoleRoute>} />
            <Route path="paiements" element={<RoleRoute allowed={['administrateur', 'receptionniste']}><PaiementsPage /></RoleRoute>} />
            <Route path="tarifs" element={<RoleRoute allowed={[]}><TarifsPage /></RoleRoute>} />
            <Route path="personnel" element={<RoleRoute allowed={['chef personnel']}><PersonnelPage /></RoleRoute>} />
            <Route path="rapports" element={<RoleRoute allowed={['chef personnel', 'receptionniste']}><RapportsPage /></RoleRoute>} />
            <Route path="calendrier" element={<RoleRoute allowed={['receptionniste']}><ReservationCalendarPage /></RoleRoute>} />
            <Route path="reclamations" element={<RoleRoute allowed={['receptionniste', 'chef personnel']}><ReclamationsPage /></RoleRoute>} />
            <Route path="notifications" element={<RoleRoute allowed={['receptionniste', 'chef personnel', 'technicien', 'femme de menage', 'client']}><NotificationsPage /></RoleRoute>} />
            <Route path="activite" element={<RoleRoute allowed={['chef personnel']}><ActivityPage /></RoleRoute>} />
            <Route path="profil" element={<ProfilePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
