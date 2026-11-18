import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useApp } from '../../context/AppContext';
import { ConfirmDialog, EmptyRow, PageHeader, SearchInput, SkeletonRows, Table } from './ui';

const AdminUsers = () => {
  const { user: me, fetchUsers, changeUserRole } = useApp();
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState('');
  const [pending, setPending] = useState(null);

  const load = useCallback(
    () =>
      fetchUsers().then(setUsers, (error) => {
        toast.error(error.message);
        setUsers([]);
      }),
    [fetchUsers],
  );

  useEffect(() => {
    load();
  }, [load]);

  const term = search.toLowerCase();
  const filtered = (users || []).filter(
    (u) => `${u.name} ${u.lastName}`.toLowerCase().includes(term) || u.email?.toLowerCase().includes(term),
  );

  const nextRole = (u) => (u.userRole === 'ADMIN' ? 'CUSTOMER' : 'ADMIN');

  return (
    <div>
      <PageHeader title="Usuarios" description="Consulta las cuentas y define quién administra la tienda." />
      <SearchInput value={search} onChange={setSearch} placeholder="Buscar por nombre o correo" />

      <Table head={['Usuario', 'Correo', 'Rol', '']}>
        {users === null ? (
          <SkeletonRows cols={4} />
        ) : filtered.length === 0 ? (
          <EmptyRow cols={4}>No hay usuarios que coincidan con la búsqueda.</EmptyRow>
        ) : (
          filtered.map((u) => {
            const isMe = u.email === me.email;
            return (
              <tr key={u.id} className="hover:bg-paper/60">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-100 font-semibold text-primary-800"
                    >
                      {u.name?.charAt(0).toUpperCase() || 'U'}
                    </span>
                    <span className="font-medium whitespace-nowrap">
                      {u.name} {u.lastName} {isMe && <span className="text-ink-muted">(tú)</span>}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-ink-soft">{u.email}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      u.userRole === 'ADMIN' ? 'bg-ink text-white' : 'bg-paper text-ink-soft ring-1 ring-line'
                    }`}
                  >
                    {u.userRole === 'ADMIN' ? 'Administrador' : 'Cliente'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setPending(u)}
                    disabled={isMe}
                    title={isMe ? 'No puedes cambiar tu propio rol' : undefined}
                    className="btn-secondary h-9 min-h-0 px-3 text-xs"
                  >
                    {u.userRole === 'ADMIN' ? 'Quitar admin' : 'Hacer admin'}
                  </button>
                </td>
              </tr>
            );
          })
        )}
      </Table>

      <ConfirmDialog
        open={Boolean(pending)}
        title={pending && nextRole(pending) === 'ADMIN' ? 'Dar acceso de administrador' : 'Quitar acceso de administrador'}
        message={
          pending &&
          (nextRole(pending) === 'ADMIN'
            ? `${pending.name} podrá gestionar usuarios, categorías y productos.`
            : `${pending.name} dejará de tener acceso al panel de administración.`)
        }
        confirmLabel="Confirmar"
        danger={pending ? nextRole(pending) === 'CUSTOMER' : false}
        onClose={() => setPending(null)}
        onConfirm={async () => {
          try {
            await changeUserRole(pending.email, nextRole(pending));
            toast.success('Rol actualizado');
            await load();
          } catch (error) {
            toast.error(error.message);
          }
        }}
      />
    </div>
  );
};

export default AdminUsers;
