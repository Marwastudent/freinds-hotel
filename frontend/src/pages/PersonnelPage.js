import { useEffect, useState } from 'react';
import http from '../api/http';
import ManagementPage from '../components/ManagementPage';
import { resourceService } from '../services/resourceService';

const service = resourceService('/personnel');

export default function PersonnelPage() {
  const [roles, setRoles] = useState([]);

  useEffect(() => {
    http.get('/personnel/roles').then((response) => {
      setRoles((response.data.data || []).map((role) => ({ value: role.id, label: role.name })));
    }).catch(() => setRoles([]));
  }, []);

  return (
    <ManagementPage
      title="Personnel"
      subtitle="Employes, acces et affectation des roles."
      service={service}
      fields={[
        { name: 'name', label: 'Nom complet' },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'password', label: 'Mot de passe', type: 'password' },
        { name: 'role_ids', label: 'Roles', type: 'multiselect', options: roles, full: true },
      ]}
      columns={[
        { key: 'name', label: 'Nom' },
        { key: 'email', label: 'Email' },
        { key: 'roles', label: 'Roles', render: (row) => (row.roles || []).map((role) => role.name).join(', ') || 'Aucun' },
      ]}
      normalizeEdit={(row) => ({ ...row, role_ids: (row.roles || []).map((role) => role.id), password: '' })}
    />
  );
}
