import { useState } from 'react';
import { LoaderCircle, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../../context/AppContext';
import { PLACEHOLDER_IMG, formatPrice, productCover, productImages } from '../../config/api';
import Modal from '../../components/Modal';
import { ConfirmDialog, EmptyRow, ImagePicker, PageHeader, SearchInput, SkeletonRows, Table } from './ui';

const MAX_PHOTOS = 5;
const emptyForm = { name: '', description: '', price: '', categoryId: '' };

const AdminProducts = () => {
  const { products, categories, categoryById, catalogStatus, createProduct, updateProduct, deleteProduct } = useApp();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // null = cerrado, {} = nuevo, producto = editar
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const isNew = editing && !editing.id;
  const filtered = products.filter((p) => p.name?.toLowerCase().includes(search.toLowerCase()));

  const openForm = (product = {}) => {
    setEditing(product);
    setForm(
      product.id
        ? {
            name: product.name || '',
            description: product.description || '',
            price: String(product.price ?? ''),
            categoryId: String(product.categoryId ?? ''),
          }
        : emptyForm,
    );
    setFiles([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isNew && files.length === 0) {
      toast.error('Agrega al menos una foto del producto.');
      return;
    }
    setSaving(true);
    const data = new FormData();
    data.append('name', form.name.trim());
    data.append('description', form.description.trim());
    data.append('price', String(Math.round(Number(form.price))));
    data.append('categoryId', form.categoryId);
    files.forEach((f) => data.append('images', f));
    try {
      if (isNew) await createProduct(data);
      else await updateProduct(editing.id, data);
      toast.success(isNew ? 'Producto creado' : 'Producto actualizado');
      setEditing(null);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Productos"
        description="Gestiona el catálogo de instrumentos."
        action={
          <button type="button" onClick={() => openForm()} className="btn-primary" disabled={!categories.length}>
            <Plus size={18} /> Nuevo producto
          </button>
        }
      />
      <SearchInput value={search} onChange={setSearch} placeholder="Buscar producto" />

      <Table head={['Producto', 'Categoría', 'Precio / día', '']}>
        {catalogStatus === 'loading' ? (
          <SkeletonRows cols={4} />
        ) : filtered.length === 0 ? (
          <EmptyRow cols={4}>{products.length ? 'Ningún producto coincide con la búsqueda.' : 'Aún no hay productos.'}</EmptyRow>
        ) : (
          filtered.map((p) => (
            <tr key={p.id} className="hover:bg-paper/60">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <img
                    src={productCover(p)}
                    alt=""
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = PLACEHOLDER_IMG;
                    }}
                    className="size-12 shrink-0 rounded-lg bg-paper object-cover"
                  />
                  <span className="line-clamp-2 min-w-40 font-medium">{p.name}</span>
                </div>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-ink-soft">
                {p.categoryName || categoryById[String(p.categoryId)]?.name || '—'}
              </td>
              <td className="px-4 py-3 font-semibold whitespace-nowrap tabular-nums">{formatPrice(p.price)}</td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1">
                  <button type="button" onClick={() => openForm(p)} className="icon-btn" aria-label={`Editar ${p.name}`}>
                    <Pencil size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setToDelete(p)}
                    className="icon-btn hover:bg-red-50 hover:text-red-700"
                    aria-label={`Eliminar ${p.name}`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </td>
            </tr>
          ))
        )}
      </Table>

      <Modal open={Boolean(editing)} onClose={() => !saving && setEditing(null)} title={isNew ? 'Nuevo producto' : 'Editar producto'}>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="p-name" className="label">
              Nombre
            </label>
            <input id="p-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field" />
          </div>
          <div>
            <label htmlFor="p-desc" className="label">
              Descripción
            </label>
            <textarea
              id="p-desc"
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="field py-3"
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="p-price" className="label">
                Precio por día
              </label>
              <input
                id="p-price"
                type="number"
                inputMode="numeric"
                required
                min="1"
                step="1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="field tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="p-cat" className="label">
                Categoría
              </label>
              <select
                id="p-cat"
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="field"
              >
                <option value="">Selecciona…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <p className="label" id="p-img-label">
              Fotos <span className="font-normal text-ink-muted">(máximo {MAX_PHOTOS})</span>
            </p>
            {!isNew && files.length === 0 && productImages(editing).length > 0 && (
              <div className="mb-3">
                <p className="mb-2 text-xs text-ink-muted">Fotos actuales</p>
                <div className="flex flex-wrap gap-2">
                  {productImages(editing).map((src, i) => (
                    <img key={i} src={src} alt="" className="size-14 rounded-lg border border-line object-cover" />
                  ))}
                </div>
              </div>
            )}
            <ImagePicker
              id="p-img"
              files={files}
              onChange={setFiles}
              max={MAX_PHOTOS}
              hint={
                isNew
                  ? 'Puedes elegir varias a la vez. La primera será la portada.'
                  : 'Opcional: si agregas fotos nuevas, reemplazan todas las actuales.'
              }
            />
          </div>
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setEditing(null)} disabled={saving} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <LoaderCircle size={16} className="animate-spin" />}
              {isNew ? 'Crear producto' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Eliminar producto"
        message={toDelete && `Se eliminará “${toDelete.name}” del catálogo. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          try {
            await deleteProduct(toDelete.id);
            toast.success('Producto eliminado');
          } catch (error) {
            toast.error(error.message);
          }
        }}
      />
    </div>
  );
};

export default AdminProducts;
