import { useEffect, useState } from 'react';
import { ImagePlus, LoaderCircle, Search, X } from 'lucide-react';
import Modal from '../../components/Modal';

export const PageHeader = ({ title, description, action }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      {description && <p className="mt-1 text-ink-soft">{description}</p>}
    </div>
    {action}
  </div>
);

export const SearchInput = ({ value, onChange, placeholder }) => (
  <div className="relative mb-4 max-w-sm">
    <Search className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted" size={18} />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      className="field pl-11"
    />
  </div>
);

export const Table = ({ head, children }) => (
  <div className="overflow-hidden rounded-2xl border border-line bg-white">
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line bg-paper text-xs font-semibold text-ink-soft">
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col" className={`px-4 py-3 whitespace-nowrap ${h === '' ? 'w-px' : ''}`}>
                {h === '' ? <span className="sr-only">Acciones</span> : h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  </div>
);

export const EmptyRow = ({ cols, children }) => (
  <tr>
    <td colSpan={cols} className="px-4 py-14 text-center text-ink-muted">
      {children}
    </td>
  </tr>
);

export const SkeletonRows = ({ cols, rows = 4 }) =>
  [...Array(rows)].map((_, i) => (
    <tr key={i} aria-hidden="true">
      {[...Array(cols)].map((__, j) => (
        <td key={j} className="px-4 py-4">
          <div className="skeleton h-4 w-full max-w-32" />
        </td>
      ))}
    </tr>
  ));

/** Confirmación para acciones destructivas o sensibles. */
export const ConfirmDialog = ({ open, title, message, confirmLabel, danger = true, onConfirm, onClose }) => {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal open={open} onClose={() => !busy && onClose()} title={title} size="sm">
      <p className="text-ink-soft">{message}</p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} disabled={busy} className="btn-secondary">
          Cancelar
        </button>
        <button type="button" onClick={run} disabled={busy} className={danger ? 'btn-danger' : 'btn-primary'}>
          {busy && <LoaderCircle size={16} className="animate-spin" />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
};

const MAX_SIDE = 1600;
const MAX_BYTES = 3 * 1024 * 1024; // MySQL acepta paquetes de 4 MB por defecto

/**
 * Reduce la imagen a 1600 px como máximo y la convierte a WebP para que pese poco.
 * Los SVG y GIF se envían tal cual.
 */
async function compressImage(file) {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.type === 'image/gif') return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85));
  if (!blob || blob.size >= file.size) return file;
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: 'image/webp' });
}

const formatSize = (bytes) => (bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

const Thumb = ({ file, index, onRemove }) => {
  const [src] = useState(() => URL.createObjectURL(file));
  useEffect(() => () => URL.revokeObjectURL(src), [src]);
  return (
    <figure className="relative">
      <img src={src} alt="" className="size-20 rounded-xl border border-line object-cover" />
      {index === 0 && (
        <span className="absolute bottom-1 left-1 rounded-md bg-ink/80 px-1.5 text-[10px] font-semibold text-white">Portada</span>
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Quitar ${file.name}`}
        className="absolute -top-2 -right-2 inline-flex size-6 items-center justify-center rounded-full bg-white text-ink shadow-card ring-1 ring-line hover:bg-red-50 hover:text-red-700"
      >
        <X size={14} />
      </button>
      <figcaption className="mt-1 text-center text-[11px] tabular-nums text-ink-muted">{formatSize(file.size)}</figcaption>
    </figure>
  );
};

/**
 * Selector de imágenes con compresión automática y vista previa.
 * Con `max` > 1 las fotos se van agregando (se pueden elegir en varias tandas) hasta el límite.
 */
export const ImagePicker = ({ id, files, onChange, max = 1, hint }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const multiple = max > 1;
  const remaining = max - files.length;

  const handleChange = async (e) => {
    const input = e.target;
    const picked = Array.from(input.files || []);
    input.value = ''; // permite volver a elegir el mismo archivo
    if (!picked.length) return;
    setError('');

    let accepted = picked;
    if (multiple && picked.length > remaining) {
      accepted = picked.slice(0, remaining);
      setError(`Máximo ${max} fotos. Se agregaron solo ${accepted.length}.`);
    }
    if (!accepted.length) return;

    setBusy(true);
    try {
      const compressed = await Promise.all(accepted.map(compressImage));
      const ok = compressed.filter((f) => f.size <= MAX_BYTES);
      const tooBig = compressed.find((f) => f.size > MAX_BYTES);
      if (tooBig) setError(`“${tooBig.name}” pesa ${formatSize(tooBig.size)} y el máximo es ${formatSize(MAX_BYTES)}.`);
      onChange(multiple ? [...files, ...ok] : ok.slice(0, 1));
    } catch {
      setError('No pudimos leer una de las imágenes. Prueba con un JPG, PNG o WebP.');
    } finally {
      setBusy(false);
    }
  };

  const full = multiple && remaining <= 0;

  return (
    <div>
      <label
        htmlFor={id}
        className={`flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-line bg-paper/60 px-4 py-5 text-center transition-colors hover:border-primary-500 hover:bg-primary-50 has-[:focus-visible]:border-primary-600 ${
          full || busy ? 'pointer-events-none opacity-50' : ''
        }`}
      >
        {busy ? <LoaderCircle size={22} className="animate-spin text-ink-muted" /> : <ImagePlus size={22} className="text-ink-muted" />}
        <span className="text-sm font-semibold">
          {busy ? 'Optimizando imágenes…' : full ? `Ya tienes ${max} fotos` : multiple ? 'Agregar fotos' : 'Elegir imagen'}
        </span>
        {multiple && (
          <span className="text-xs tabular-nums text-ink-muted">
            {files.length} de {max}
          </span>
        )}
        <input
          id={id}
          type="file"
          accept="image/*"
          multiple={multiple}
          disabled={busy || full}
          onChange={handleChange}
          aria-describedby={`${id}-hint`}
          className="sr-only"
        />
      </label>
      <p id={`${id}-hint`} className={`mt-1.5 text-xs ${error ? 'text-red-700' : 'text-ink-muted'}`} role={error ? 'alert' : undefined}>
        {error || hint}
      </p>
      {files.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-3">
          {files.map((f, i) => (
            <Thumb key={`${f.name}-${f.size}-${i}`} file={f} index={multiple ? i : -1} onRemove={() => onChange(files.filter((_, j) => j !== i))} />
          ))}
        </div>
      )}
    </div>
  );
};
