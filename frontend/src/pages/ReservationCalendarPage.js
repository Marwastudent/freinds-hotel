import { useEffect, useMemo, useState } from 'react';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { resourceService } from '../services/resourceService';

const reservationsService = resourceService('/reservations');

const iso = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const monthRange = (month) => {
  const [year, monthIndex] = month.split('-').map(Number);
  const firstDay = new Date(year, monthIndex - 1, 1);
  const lastDay = new Date(year, monthIndex, 0);

  return {
    date_from: iso(firstDay),
    date_to: iso(lastDay),
  };
};

const currentMonth = () => iso(new Date()).slice(0, 7);

export default function ReservationCalendarPage() {
  const [reservations, setReservations] = useState([]);
  const [month, setMonth] = useState(currentMonth);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    reservationsService
      .list({ ...monthRange(month), per_page: 500 })
      .then((response) => setReservations(response.data || []))
      .catch(() => setReservations([]))
      .finally(() => setLoading(false));
  }, [month]);

  const days = useMemo(() => {
    const [year, monthIndex] = month.split('-').map(Number);
    const end = new Date(year, monthIndex, 0);
    const list = [];

    for (let day = 1; day <= end.getDate(); day++) {
      list.push(new Date(year, monthIndex - 1, day));
    }

    while (list[0].getDay() !== 1) {
      const previous = new Date(list[0]);
      previous.setDate(previous.getDate() - 1);
      list.unshift(previous);
    }

    while (list.length % 7 !== 0) {
      const next = new Date(list[list.length - 1]);
      next.setDate(next.getDate() + 1);
      list.push(next);
    }

    return list;
  }, [month]);

  const reservationsForDay = (day) => {
    const date = iso(day);
    return reservations.filter((reservation) => (
      reservation.date_arrivee <= date && reservation.date_depart >= date
    ));
  };

  return (
    <div className="page-shell">
      <PageHeader
        title="Calendrier des reservations"
        subtitle="Vue mensuelle des occupations par date."
        kicker="Planning"
        actions={<input className="form-control month-input" type="month" value={month} onChange={(event) => setMonth(event.target.value)} />}
      />
      <div className="panel p-3">
        {loading && <div className="text-muted mb-3">Chargement des reservations...</div>}
        <div className="calendar-grid calendar-weekdays">
          {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((day) => <div key={day}>{day}</div>)}
        </div>
        <div className="calendar-grid">
          {days.map((day) => {
            const inMonth = iso(day).startsWith(month);
            const rows = reservationsForDay(day);

            return (
              <div className={`calendar-day ${inMonth ? '' : 'muted'}`} key={iso(day)}>
                <div className="calendar-date">{day.getDate()}</div>
                <div className="calendar-items">
                  {rows.slice(0, 3).map((reservation) => (
                    <div className="calendar-item" key={`${reservation.id}-${iso(day)}`}>
                      <span>{reservation.chambre?.numero || '-'}</span>
                      <StatusBadge value={reservation.statut} />
                    </div>
                  ))}
                  {rows.length > 3 && <small className="text-muted">+{rows.length - 3} autres</small>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
