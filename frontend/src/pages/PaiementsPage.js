import { CheckCircle2, RefreshCw, Search, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import http from '../api/http';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';

const today = new Date().toISOString().slice(0, 10);

const loadAll = async (endpoint, params = {}) => {
  let page = 1;
  let lastPage = 1;
  const rows = [];

  do {
    const response = await http.get(endpoint, { params: { ...params, per_page: 100, page } });
    rows.push(...(response.data.data || []));
    lastPage = response.data.meta?.last_page || 1;
    page += 1;
  } while (page <= lastPage);

  return rows;
};

const clientName = (reservation) => {
  const client = reservation?.client;

  return client ? `${client.prenom} ${client.nom}` : '-';
};

const buildInvoices = (reservations, payments) => {
  const paymentByReservation = new Map(payments.map((payment) => [String(payment.reservation_id), payment]));

  return reservations.map((reservation) => {
    const payment = paymentByReservation.get(String(reservation.id));

    return {
      id: reservation.id,
      payment_id: payment?.id,
      reference: payment?.reference_paiement || `FACT-${reservation.numero_reservation}`,
      reservation_id: reservation.id,
      reservation_number: reservation.numero_reservation,
      client: clientName(reservation),
      room: reservation.chambre?.numero || '-',
      amount: payment?.montant ?? reservation.montant_total ?? 0,
      date: payment?.date_paiement || reservation.date_arrivee,
      status: payment?.statut || 'non payee',
    };
  });
};

export default function PaiementsPage() {
  const [reservations, setReservations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [filters, setFilters] = useState({ search: '', statut: '' });
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);

  const invoices = useMemo(() => buildInvoices(reservations, payments), [reservations, payments]);
  const filteredInvoices = useMemo(() => {
    const search = filters.search.trim().toLowerCase();

    return invoices.filter((invoice) => {
      const matchesStatus = !filters.statut || invoice.status === filters.statut;
      const matchesSearch = !search || [
        invoice.reference,
        invoice.reservation_number,
        invoice.client,
        invoice.room,
      ].some((value) => String(value || '').toLowerCase().includes(search));

      return matchesStatus && matchesSearch;
    });
  }, [filters, invoices]);

  const load = async () => {
    setLoading(true);
    setNotice(null);

    try {
      const [reservationRows, paymentRows] = await Promise.all([
        loadAll('/reservations'),
        loadAll('/paiements'),
      ]);
      setReservations(reservationRows);
      setPayments(paymentRows);
    } catch (error) {
      setReservations([]);
      setPayments([]);
      setNotice({ type: 'danger', text: 'Impossible de charger les factures.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markPaid = async (invoice) => {
    setNotice(null);
    try {
      if (invoice.payment_id) {
        await http.put(`/paiements/${invoice.payment_id}`, {
          statut: 'payee',
          date_paiement: today,
          montant: invoice.amount,
          mode_paiement: 'especes',
        });
      } else {
        await http.post('/paiements', {
          reservation_id: invoice.reservation_id,
          montant: invoice.amount,
          date_paiement: today,
          statut: 'payee',
          mode_paiement: 'especes',
        });
      }

      setNotice({ type: 'success', text: 'Facture marquee comme payee.' });
      await load();
    } catch (error) {
      setNotice({ type: 'danger', text: error.response?.data?.message || 'Impossible de mettre a jour la facture.' });
    }
  };

  const markUnpaid = async (invoice) => {
    if (!invoice.payment_id) return;

    setNotice(null);
    try {
      await http.put(`/paiements/${invoice.payment_id}`, {
        statut: 'non payee',
        montant: invoice.amount,
        mode_paiement: 'especes',
      });
      setNotice({ type: 'success', text: 'Facture marquee comme non payee.' });
      await load();
    } catch (error) {
      setNotice({ type: 'danger', text: error.response?.data?.message || 'Impossible de mettre a jour la facture.' });
    }
  };

  return (
    <div className="page-shell">
      <PageHeader
        title="Factures"
        subtitle="Toutes les factures de tous les clients, generees a partir des reservations."
        kicker="Finance"
        actions={(
          <button className="btn btn-outline-secondary d-flex align-items-center gap-2" onClick={load}>
            <RefreshCw size={17} />
            Actualiser
          </button>
        )}
      />

      {notice && <div className={`alert alert-${notice.type}`}>{notice.text}</div>}

      <div className="panel table-panel p-3">
        <form className="filter-row d-flex gap-2 mb-3" onSubmit={(event) => event.preventDefault()}>
          <div className="input-group">
            <span className="input-group-text"><Search size={16} /></span>
            <input
              className="form-control"
              placeholder="Recherche facture, reservation, client ou chambre"
              value={filters.search}
              onChange={(event) => setFilters({ ...filters, search: event.target.value })}
            />
          </div>
          <select
            className="form-select filter-select"
            value={filters.statut}
            onChange={(event) => setFilters({ ...filters, statut: event.target.value })}
          >
            <option value="">Tous les statuts</option>
            <option value="payee">Payee</option>
            <option value="non payee">Non payee</option>
          </select>
        </form>

        {loading ? (
          <div className="text-muted p-4">Chargement...</div>
        ) : (
          <div className="table-responsive app-table-wrap">
            <table className="table app-table align-middle mb-0">
              <thead>
                <tr>
                  <th>Reference facture</th>
                  <th>Reservation</th>
                  <th>Client</th>
                  <th>Chambre</th>
                  <th>Montant</th>
                  <th>Date</th>
                  <th>Statut</th>
                  <th className="text-end action-column">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.length === 0 && (
                  <tr><td colSpan="8" className="text-center text-muted py-4">Aucune facture a afficher</td></tr>
                )}
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td>{invoice.reference}</td>
                    <td>{invoice.reservation_number}</td>
                    <td>{invoice.client}</td>
                    <td>{invoice.room}</td>
                    <td>{invoice.amount} MAD</td>
                    <td>{invoice.date || '-'}</td>
                    <td><StatusBadge value={invoice.status} /></td>
                    <td className="text-end action-column">
                      <div className="d-flex justify-content-end gap-1">
                        {invoice.status !== 'payee' && (
                          <button className="btn btn-sm btn-icon btn-outline-success" onClick={() => markPaid(invoice)} title="Marquer payee">
                            <CheckCircle2 size={15} />
                          </button>
                        )}
                        {invoice.status === 'payee' && (
                          <button className="btn btn-sm btn-icon btn-outline-danger" onClick={() => markUnpaid(invoice)} title="Marquer non payee">
                            <XCircle size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
