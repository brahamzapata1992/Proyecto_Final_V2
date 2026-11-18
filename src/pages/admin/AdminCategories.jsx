import { useState } from 'react';
import { LoaderCircle, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../../context/AppContext';
import { PLACEHOLDER_IMG, base64ToSrc } from '../../config/api';
import Modal from '../../components/Modal';
import { ConfirmDialog, EmptyRow, ImagePicker, PageHeader, SearchInput, SkeletonRows, Table } from './ui';

const emptyForm = { name: '', description: '' };

const AdminCategories = () => {
  const { categories, catalogStatus, products, createCategory, deleteCategory } = useApp();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const countFor = (id) => products.filter((p) => String(p.categoryId) === String(id)).length;
  const filtered = categories.filter((c) => c.name?.toLowerCase().includes(search.toLowerCase()));

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!files.length) {
      toast.error('Elige una imagen para la categoría.');
      return;
    }
    setSaving(true);
    const data = new FormData();
    data.append('name', form.name.trim());
    data.append('description', form.description.trim());
    data.append('img', files[0]);
    try {
      await createCategory(data);
      toast.success('Categoría creada');
      setOpen(false);
      setForm(emptyForm);
      setFiles([]);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Categorías"
        description="Organiza el catálogo. Solo se pueden eliminar categorías sin productos."
        action={
          <button type="button" onClick={() => setOpen(true)} className="btn-primary">
            <Plus size={18} /> Nueva categoría
          </button>
        }
      />
      <SearchInput value={search} onChange={setSearch} placeholder="Buscar categoría" />

      <Table head={['Categoría', 'Descripción', 'Productos', '']}>
        {catalogStatus === 'loading' ? (
          <SkeletonRows cols={4} />
        ) : filtered.length === 0 ? (
          <EmptyRow cols={4}>{categories.length ? 'Ninguna categoría coincide con la búsqueda.' : 'Aún no hay categorías.'}</EmptyRow>
        ) : (
          filtered.map((c) => {
            const count = countFor(c.id);
            return (
              <tr key={c.id} className="hover:bg-paper/60">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={base64ToSrc(c.img) || PLACEHOLDER_IMG}
                      alt=""
                      className="size-11 shrink-0 rounded-lg bg-paper object-contain p-1"
                    />
                    <span className="font-medium">{c.name}</span>
                  </div>
                </td>
                <td className="max-w-sm px-4 py-3 text-ink-soft">
                  <span className="line-clamp-2">{c.description || '—'}</span>
                </td>
                <td className="px-4 py-3 tabular-nums text-ink-soft">{count}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setToDelete(c)}
                    disabled={count > 0}
                    title={count > 0 ? 'Tiene productos asociados' : undefined}
                    className="icon-btn hover:bg-red-50 hover:text-red-700 disabled:opacity-30"
                    aria-label={`Eliminar ${c.name}`}
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            );
          })
        )}
      </Table>

      <Modal open={open} onClose={() => !saving && setOpen(false)} title="Nueva categoría">
        <form onSubmit={handleCreate} className="space-y-5">
          <div>
            <label htmlFor="cat-name" className="label">
              Nombre
            </label>
            <input
              id="cat-name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="field"
              placeholder="Ej. Cuerdas"
            />
          </div>
          <div>
            <label htmlFor="cat-desc" className="label">
              Descripción
            </label>
            <textarea
              id="cat-desc"
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="field py-3"
            />
          </div>
          <div>
            <p className="label">Imagen</p>
            <ImagePicker id="cat-img" files={files} onChange={setFiles} hint="PNG o SVG con fondo transparente se ven mejor." />
          </div>
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setOpen(false)} disabled={saving} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <LoaderCircle size={16} className="animate-spin" />}
              Crear categoría
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Eliminar categoría"
        message={toDelete && `Se eliminará “${toDelete.name}”. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          try {
            await deleteCategory(toDelete.id);
            toast.success('Categoría eliminada');
          } catch (error) {
            toast.error(error.message);
          }
        }}
      />
    </div>
  );
};

export default AdminCategories;
