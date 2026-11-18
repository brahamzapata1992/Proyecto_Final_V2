import { useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { ChevronLeft, ChevronRight, RefreshCw, SearchX, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import SearchHero from '../components/SearchHero';
import Categories from '../components/Categories';
import ProductCard from '../components/ProductCard';
import ProductCardSkeleton from '../components/ProductCardSkeleton';

const PER_PAGE = 8;

// Devuelve las páginas a mostrar con "…" cuando hay muchas
const pageList = (current, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? ['…', p] : [p]));
};

const Home = () => {
  const { products, catalogStatus, categoryById, loadCatalog } = useApp();
  const [params, setParams] = useSearchParams();
  const gridRef = useRef(null);

  const q = params.get('q') || '';
  const categoria = params.get('categoria') || '';
  const page = Math.max(1, Number(params.get('page')) || 1);

  const updateParams = (next, { scroll = false } = {}) => {
    const merged = { q, categoria, ...next };
    const clean = Object.fromEntries(Object.entries(merged).filter(([, v]) => v && v !== 1 && v !== '1'));
    setParams(clean, { replace: !scroll });
    if (scroll) gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filtered = useMemo(() => {
    const term = q.toLowerCase();
    return products.filter((p) => {
      const matchesText = !term || p.name?.toLowerCase().includes(term) || p.description?.toLowerCase().includes(term);
      const matchesCategory = !categoria || String(p.categoryId) === categoria;
      return matchesText && matchesCategory;
    });
  }, [products, q, categoria]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);
  const hasFilters = Boolean(q || categoria);

  const title = categoria
    ? categoryById[categoria]?.name || 'Instrumentos'
    : q
      ? `Resultados para “${q}”`
      : 'Instrumentos recomendados';

  return (
    <main>
      <SearchHero
        key={`${q}|${categoria}`}
        initialQuery={q}
        initialCategory={categoria}
        onSearch={(next) => updateParams({ ...next, page: 1 }, { scroll: true })}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8" aria-labelledby="cat-title">
        <h2 id="cat-title" className="mb-5 text-xl font-bold tracking-tight">
          Categorías
        </h2>
        <Categories selected={categoria} onSelect={(id) => updateParams({ categoria: id, page: 1 })} />
      </section>

      <section ref={gridRef} className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6 lg:px-8" aria-labelledby="grid-title">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="grid-title" className="text-xl font-bold tracking-tight">
              {title}
            </h2>
            {catalogStatus === 'ready' && (
              <p className="mt-1 text-sm text-ink-muted" aria-live="polite">
                {filtered.length} {filtered.length === 1 ? 'instrumento' : 'instrumentos'}
              </p>
            )}
          </div>
          {hasFilters && (
            <button type="button" onClick={() => setParams({})} className="btn-ghost -mr-3 h-9 min-h-0 px-3">
              <X size={16} /> Quitar filtros
            </button>
          )}
        </div>

        {catalogStatus === 'loading' && (
          <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {[...Array(PER_PAGE)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        )}

        {catalogStatus === 'error' && (
          <div className="rounded-3xl bg-paper px-6 py-14 text-center">
            <p className="text-lg font-semibold">No pudimos cargar el catálogo</p>
            <p className="mx-auto mt-2 max-w-md text-ink-soft">
              El servidor no respondió. Revisa tu conexión o inténtalo de nuevo en unos segundos.
            </p>
            <button type="button" onClick={loadCatalog} className="btn-primary mt-6">
              <RefreshCw size={16} /> Reintentar
            </button>
          </div>
        )}

        {catalogStatus === 'ready' && filtered.length === 0 && (
          <div className="rounded-3xl bg-paper px-6 py-14 text-center">
            <SearchX size={40} className="mx-auto text-ink-muted" aria-hidden="true" />
            <p className="mt-4 text-lg font-semibold">
              {products.length === 0 ? 'Aún no hay instrumentos publicados' : 'No encontramos instrumentos con esos filtros'}
            </p>
            {hasFilters && (
              <button type="button" onClick={() => setParams({})} className="btn-primary mt-6">
                Ver todos los instrumentos
              </button>
            )}
          </div>
        )}

        {catalogStatus === 'ready' && filtered.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
              {visible.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Paginación">
                <button
                  type="button"
                  onClick={() => updateParams({ page: currentPage - 1 }, { scroll: true })}
                  disabled={currentPage === 1}
                  className="icon-btn border border-line disabled:opacity-40"
                  aria-label="Página anterior"
                >
                  <ChevronLeft size={18} />
                </button>
                {pageList(currentPage, totalPages).map((p, i) =>
                  p === '…' ? (
                    <span key={`gap-${i}`} className="px-1 text-ink-muted" aria-hidden="true">
                      …
                    </span>
                  ) : (
                    <button
                      key={p}
                      type="button"
                      onClick={() => updateParams({ page: p }, { scroll: true })}
                      aria-current={p === currentPage ? 'page' : undefined}
                      className={`size-10 rounded-full text-sm font-semibold tabular-nums transition-colors ${
                        p === currentPage ? 'bg-ink text-white' : 'text-ink-soft hover:bg-paper'
                      }`}
                    >
                      {p}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  onClick={() => updateParams({ page: currentPage + 1 }, { scroll: true })}
                  disabled={currentPage === totalPages}
                  className="icon-btn border border-line disabled:opacity-40"
                  aria-label="Página siguiente"
                >
                  <ChevronRight size={18} />
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </main>
  );
};

export default Home;
