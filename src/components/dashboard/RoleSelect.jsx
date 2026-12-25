'use client';
import { useState } from 'react';
import { Select } from '@/components/ui/Form';
import { Confirm } from '@/components/ui/Modal';
import { useAdminAction } from './useAdminAction';

const ROLES = { host: 'Boshlovchi', admin: 'Admin' };
export function RoleSelect({ id, name, role, disabled }) {
  const act = useAdminAction();
  const [next, setNext] = useState(null);
  return (
    <>
      <Select aria-label={`${name} roli`} value={role} disabled={disabled} onChange={(e) => setNext(e.target.value)} className="w-40">{Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
      <Confirm open={Boolean(next)} onClose={() => setNext(null)} title="Rol o'zgartirilsinmi?" confirmLabel="O'zgartirish" onConfirm={() => act(`/api/admin/users/${id}`, { method: 'PATCH', body: { role: next } }, "Rol o'zgartirildi").catch(() => {})}>{name} endi «{ROLES[next]}» bo'ladi.{next === 'admin' && " Admin barcha savol va sozlamalarni o'zgartira oladi."}</Confirm>
    </>
  );
}
