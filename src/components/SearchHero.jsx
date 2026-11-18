import { useCallback, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { ChevronDown, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import useDismiss from '../hooks/useDismiss';
import { productCover } from '../config/api';

import fondoHome from '../assets/home/fondo_home.svg';
import mujerHome from '../assets/home/mujer_home.webp';

const SearchHero = ({ initialQuery = '', initialCategory = '', onSearch }) => {
  const { categories, products } = useApp();
  const navigate = useNavigate();
  const listId = useId();
  const boxRef = useRef(null);

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);

  const close = useCallback(() => {
    setOpen(false);
    setHighlight(-1);
  }, []);
  useDismiss(boxRef, open, close);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) => p.name?.toLowerCase().includes(q)).slice(0, 6);
  }, [query, products]);

  const showList = open && suggestions.length > 0;

  const submit = (e) => {
    e.preventDefault();
    if (highlight >= 0 && suggestions[highlight]) {
      navigate(`/producto/${suggestions[highlight].id}`);
      return;
    }
    close();
    onSearch({ q: query.trim(), categoria: category });
  };

  const onKeyDown = (e) => {
    if (!showList) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight((h) => (h + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => (h <= 0 ? suggestions.length - 1 : h - 1));
    }
  };

  return (
    <section
      className="relative isolate overflow-hidden bg-primary-600 bg-cover bg-center"
      style={{ backgroundImage: `url(${fondoHome})` }}
    >
      <div className="mx-auto grid max-w-7xl items-end gap-6 px-4 py-10 sm:px-6 md:py-14 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-8 lg:py-16">
        <div>
          <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-white drop-shadow-[0_1px_8px_rgb(61_36_0/0.35)] md:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
            Busca el instrumento que deseas rentar al mejor precio
          </h1>

          <form
            onSubmit={submit}
            role="search"
            className="mt-8 grid gap-3 rounded-2xl bg-white p-3 shadow-pop sm:grid-cols-[minmax(0,1fr)_minmax(0,220px)_auto]"
          >
            <div className="relative" ref={boxRef}>
              <label htmlFor="hero-q" className="sr-only">
                Buscar instrumento
              </label>
              <Search className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted" size={18} />
              <input
                id="hero-q"
                type="search"
                autoComplete="off"
                placeholder="Guitarra, batería, saxofón…"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOpen(true);
                  setHighlight(-1);
                }}
                onFocus={() => setOpen(true)}
                onKeyDown={onKeyDown}
                role="combobox"
                aria-expanded={showList}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={highlight >= 0 ? `${listId}-${highlight}` : undefined}
                className="field h-12 border-transparent bg-paper pl-11"
              />

              {showList && (
                <ul
                  id={listId}
                  role="listbox"
                  className="absolute inset-x-0 top-full z-20 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-line bg-white p-1.5 shadow-pop"
                >
                  {suggestions.map((p, i) => (
                    <li
                      key={p.id}
                      id={`${listId}-${i}`}
                      role="option"
                      aria-selected={highlight === i}
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => navigate(`/producto/${p.id}`)}
                      onPointerEnter={() => setHighlight(i)}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 text-sm ${
                        highlight === i ? 'bg-primary-50' : ''
                      }`}
                    >
                      <img src={productCover(p)} alt="" className="size-10 shrink-0 rounded-lg bg-paper object-cover" />
                      <span className="truncate font-medium">{p.name}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="relative">
              <label htmlFor="hero-cat" className="sr-only">
                Categoría
              </label>
              <select
                id="hero-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="field h-12 appearance-none border-transparent bg-paper pr-10"
              >
                <option value="">Todas las categorías</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink-muted" size={18} />
            </div>

            <button type="submit" className="btn-primary h-12 px-7">
              Buscar
            </button>
          </form>
        </div>

        <img
          src={mujerHome}
          alt=""
          className="pointer-events-none -mb-16 hidden max-h-[360px] w-full self-end object-contain object-bottom lg:block"
        />
      </div>
    </section>
  );
};

export default SearchHero;
