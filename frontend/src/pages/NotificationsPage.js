import { Bell, CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import { notificationService } from '../services/resourceService';

export default function NotificationsPage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    notificationService.list().then(setItems).catch(() => setItems([]));
  }, []);

  return (
    <div className="page-shell">
      <PageHeader title="Notifications" subtitle="Alertes internes selon votre role: reclamations, taches, reservations et chambres." kicker="Centre" />
      <div className="row g-3">
        {items.map((item, index) => (
          <div className="col-md-6 col-xl-4" key={`${item.type}-${index}`}>
            <div className={`notification-card ${item.tone}`}>
              {item.tone === 'success' ? <CheckCircle2 size={22} /> : <Bell size={22} />}
              <div>
                <h2 className="h6 mb-1">{item.title}</h2>
                <p className="mb-0">{item.message}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
