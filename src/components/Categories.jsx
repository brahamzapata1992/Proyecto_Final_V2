import { useApp } from '../context/AppContext';
import { base64ToSrc } from '../config/api';

import percusionImg from '../assets/categorias/hombre_percusion.webp';
import vientosImg from '../assets/categorias/hombre_vientos.webp';
import cuerdasImg from '../assets/categorias/hombre_cuerdas.webp';

// Imagen local si la categoría no trae una propia desde el backend
const fallbackFor = (name = '') => {
  const n = name.toLowerCase();
  if (n.includes('percus')) return percusionImg;
  if (n.includes('viento')) return vientosImg;
  return cuerdasImg;
};

const Categories = ({ selected, onSelect }) => {
  const { categories, catalogStatus } = useApp();

  if (catalogStatus === 'loading') {
    return (
      <div className="flex gap-3 overflow-hidden" aria-hidden="true">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="skeleton h-32 w-32 shrink-0 rounded-2xl md:w-40" />
        ))}
      </div>
    );
  }

  if (!categories.length) return null;

  return (
    <div
      className="-mx-4 flex snap-x gap-3 overflow-x-auto overscroll-x-contain px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      role="group"
      aria-label="Filtrar por categoría"
    >
      {categories.map((category) => {
        const active = String(selected) === String(category.id);
        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelect(active ? '' : String(category.id))}
            aria-pressed={active}
            className={`group flex h-32 w-32 shrink-0 snap-start flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 transition-[background-color,border-color,box-shadow] duration-200 md:w-40 ${
              active
                ? 'border-primary-500 bg-primary-50 shadow-card'
                : 'border-transparent bg-paper hover:bg-primary-50'
            }`}
          >
            <img
              src={base64ToSrc(category.img) || fallbackFor(category.name)}
              alt=""
              loading="lazy"
              className="size-14 object-contain transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:scale-110"
            />
            <span className={`line-clamp-2 text-center text-sm font-medium ${active ? 'text-primary-800' : 'text-ink-soft'}`}>
              {category.name}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default Categories;
