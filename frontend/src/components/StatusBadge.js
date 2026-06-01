import { displayLabel } from '../utils/labels';

export default function StatusBadge({ value }) {
  const status = String(value || '').toLowerCase();
  const tone = status.includes('annul') || status.includes('maintenance') || status.includes('non payee')
    ? 'danger'
    : status.includes('attente') || status.includes('sejour') || status.includes('occup') || status.includes('basse') || status.includes('menage') || status.includes('ouverte') || status.includes('faire') || status.includes('cours')
      ? 'warning'
      : 'success';

  return <span className={`status-pill ${tone}`}>{displayLabel(value)}</span>;
}
