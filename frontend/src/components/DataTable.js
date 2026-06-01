import { Edit2, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { displayLabel } from '../utils/labels';

export default function DataTable({ columns, rows, onEdit, onDelete }) {
  return (
    <div className="table-responsive app-table-wrap">
      <table className="table app-table align-middle mb-0">
        <thead>
          <tr>
            {columns.map((column) => <th key={column.key}>{column.label}</th>)}
            <th className="text-end action-column">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length + 1} className="text-center text-muted py-5">Aucune donnee</td>
            </tr>
          )}
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map((column) => {
                const value = column.render ? column.render(row) : row[column.key];
                return (
                  <td key={column.key}>
                    {column.status ? <StatusBadge value={value} /> : displayLabel(value)}
                  </td>
                );
              })}
              <td className="text-end action-column">
                <div className="row-actions">
                  <button className="btn btn-sm btn-icon btn-outline-secondary" onClick={() => onEdit(row)} title="Modifier">
                    <Edit2 size={15} />
                  </button>
                  <button className="btn btn-sm btn-icon btn-outline-danger" onClick={() => onDelete(row.id)} title="Supprimer">
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
