import { BedDouble, CalendarCheck, CreditCard, LogIn, LogOut, Sparkles, Wrench } from 'lucide-react';
import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { dashboardService } from '../services/resourceService';

function ReservationRows({ rows, emptyText }) {
  return (
    <tbody>
      {rows.length === 0 && <tr><td colSpan="4" className="text-center text-muted py-4">{emptyText}</td></tr>}
      {rows.map((reservation) => (
        <tr key={reservation.id}>
          <td>{reservation.numero_reservation}</td>
          <td>{reservation.client ? `${reservation.client.prenom} ${reservation.client.nom}` : '-'}</td>
          <td>{reservation.chambre?.numero || '-'}</td>
          <td><StatusBadge value={reservation.statut} /></td>
        </tr>
      ))}
    </tbody>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    dashboardService.stats().then(setStats).catch(() => setStats(null));
  }, []);

  const revenueValues = Object.values(stats?.analyses?.revenus_6_mois || {});
  const maxRevenue = Math.max(...revenueValues, 1);
  const arrivals = stats?.arrivees_du_jour || [];
  const departures = stats?.departs_du_jour || [];
  const focus = 'Vue generale de la performance operationnelle de l hotel.';

  return (
    <div className="page-shell">
      <PageHeader
        title="Tableau de bord"
        subtitle={focus}
        kicker="Pilotage"
        actions={<div className="date-chip">Aujourd hui</div>}
      />

      <div className="row g-3 mb-4">
        <div className="col-md-6 col-xl-3"><StatCard icon={LogIn} label="Arrivees du jour" value={stats?.general?.arrivees_aujourdhui} /></div>
        <div className="col-md-6 col-xl-3"><StatCard icon={LogOut} label="Departs du jour" value={stats?.general?.departs_aujourdhui} /></div>
        <div className="col-md-6 col-xl-3"><StatCard icon={BedDouble} label="Chambres libres" value={stats?.general?.chambres_disponibles} helper={`${stats?.general?.chambres ?? 0} chambres au total`} /></div>
        <div className="col-md-6 col-xl-3"><StatCard icon={CreditCard} label="Factures non payees" value={`${stats?.finances?.paiements_en_attente ?? 0} MAD`} /></div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4"><StatCard icon={CalendarCheck} label="Reservations actives" value={stats?.general?.reservations} /></div>
        <div className="col-md-4"><StatCard icon={Sparkles} label="A nettoyer" value={stats?.general?.chambres_menage} /></div>
        <div className="col-md-4"><StatCard icon={Wrench} label="Maintenance" value={stats?.general?.chambres_maintenance} /></div>
      </div>

      <div className="row g-4">
        <div className="col-xl-7">
          <div className="panel p-3 mb-4">
            <h2 className="h5 mb-3">Arrivees a preparer</h2>
            <div className="table-responsive app-table-wrap">
              <table className="table app-table align-middle">
                <thead><tr><th>Numero</th><th>Client</th><th>Chambre</th><th>Statut</th></tr></thead>
                <ReservationRows rows={arrivals} emptyText="Aucune arrivee prevue aujourd hui" />
              </table>
            </div>
          </div>

          <div className="panel p-3">
            <h2 className="h5 mb-3">Departs a suivre</h2>
            <div className="table-responsive app-table-wrap">
              <table className="table app-table align-middle">
                <thead><tr><th>Numero</th><th>Client</th><th>Chambre</th><th>Statut</th></tr></thead>
                <ReservationRows rows={departures} emptyText="Aucun depart prevu aujourd hui" />
              </table>
            </div>
          </div>
        </div>

        <div className="col-xl-5">
          <div className="panel p-3 mb-4">
            <h2 className="h5 mb-3">Occupation des chambres</h2>
            {Object.entries(stats?.analyses?.chambres_par_statut || {}).map(([status, total]) => (
              <div className="d-flex justify-content-between align-items-center border-bottom py-2" key={status}>
                <StatusBadge value={status} />
                <strong>{total}</strong>
              </div>
            ))}
          </div>

          <div className="panel p-3">
            <h2 className="h5 mb-3">Revenus 6 mois</h2>
            {Object.entries(stats?.analyses?.revenus_6_mois || {}).length === 0 && (
              <div className="text-muted py-3">Aucune facture payee sur la periode.</div>
            )}
            {Object.entries(stats?.analyses?.revenus_6_mois || {}).map(([month, total]) => (
              <div className="mb-3" key={month}>
                <div className="d-flex justify-content-between small mb-1"><span>{month}</span><strong>{Number(total).toFixed(2)} MAD</strong></div>
                <div className="analysis-bar"><span style={{ width: `${Math.max(4, (total / maxRevenue) * 100)}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
