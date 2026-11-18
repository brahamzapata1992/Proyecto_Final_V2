import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import DatePicker, { registerLocale } from 'react-datepicker';
import { es } from 'date-fns/locale';
import { differenceInCalendarDays, format } from 'date-fns';
import { ArrowLeft, CalendarDays, LoaderCircle, MessageSquareText, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../context/AppContext';
import { PLACEHOLDER_IMG, base64ToSrc, formatPrice, productImages, whatsappLink } from '../config/api';
import { FavoriteButton } from '../components/ProductCard';
import Modal from '../components/Modal';
import Stars from '../components/Stars';
import NotFound from './NotFound';

registerLocale('es', es);

const fmt = (d) => format(d, "d 'de' MMM yyyy", { locale: es });

const Gallery = ({ images, name }) => {
  const [index, setIndex] = useState(0);
  const list = images.length ? images : [PLACEHOLDER_IMG];

  return (
    <div className="space-y-3">
      <div className="aspect-square overflow-hidden rounded-3xl bg-paper">
        <img key={index} src={list[index]} alt={name} className="size-full object-cover motion-safe:animate-[fade_300ms_ease-out]" />
      </div>
      {list.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Imágenes del producto">
          {list.map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Ver imagen ${i + 1} de ${list.length}`}
              aria-current={i === index}
              className={`size-18 shrink-0 overflow-hidden rounded-xl border-2 transition-[border-color,opacity] ${
                i === index ? 'border-primary-500' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={src} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <style>{`@keyframes fade { from { opacity: .4 } }`}</style>
    </div>
  );
};

const ReviewForm = ({ productId, onCreated }) => {
  const { createReview } = useApp();
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return toast.error('Elige una calificación de 1 a 5 estrellas.');
    setSending(true);
    try {
      await createReview(productId, { rating, description: text.trim() });
      toast.success('¡Gracias por tu opinión!');
      setRating(0);
      setText('');
      onCreated();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line p-5">
      <p className="label">Tu calificación</p>
      <Stars value={rating} onChange={setRating} size={24} />
      <label htmlFor="review-text" className="label mt-4">
        Comentario
      </label>
      <textarea
        id="review-text"
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="field py-3"
        placeholder="¿Cómo fue tu experiencia con este instrumento?"
      />
      <button type="submit" disabled={sending} className="btn-primary mt-4">
        {sending && <LoaderCircle size={16} className="animate-spin" />}
        Publicar opinión
      </button>
    </form>
  );
};

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { products, categoryById, user, fetchProductById, fetchProductFeatures, fetchReviews, createReservation } = useApp();

  const listed = products.find((p) => String(p.id) === id);
  const [fetched, setFetched] = useState({ id: null, status: 'loading', product: null });
  const fetchedNow = fetched.id === id ? fetched : { status: 'loading', product: null };
  const status = listed ? 'ready' : fetchedNow.status;
  const product = listed || fetchedNow.product;

  const [features, setFeatures] = useState([]);
  const [reviews, setReviews] = useState(null);
  const [range, setRange] = useState([null, null]);
  const [startDate, endDate] = range;
  const [modal, setModal] = useState(null); // null | 'confirm' | 'sending' | 'done' | 'unavailable' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  // Si se entra directo a la URL, el producto puede no estar aún en el listado
  const isListed = Boolean(listed);
  useEffect(() => {
    if (isListed) return;
    let alive = true;
    fetchProductById(id)
      .then((p) => alive && setFetched({ id, status: 'ready', product: p }))
      .catch((e) => alive && setFetched({ id, status: e.status === 404 ? 'missing' : 'error', product: null }));
    return () => {
      alive = false;
    };
  }, [id, isListed, fetchProductById]);

  const loadReviews = () =>
    fetchReviews(id)
      .then(setReviews)
      .catch(() => setReviews([]));

  useEffect(() => {
    fetchProductFeatures(id).then(setFeatures).catch(() => setFeatures([]));
    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const days = startDate && endDate ? Math.max(1, differenceInCalendarDays(endDate, startDate)) : 0;
  const total = days * (product?.price || 0);
  const avg = useMemo(
    () => (reviews?.length ? reviews.reduce((a, r) => a + (r.rating || 0), 0) / reviews.length : 0),
    [reviews],
  );

  if (status === 'missing') return <NotFound title="Este instrumento no existe" message="Puede que haya sido retirado del catálogo." />;
  if (status === 'error')
    return <NotFound title="No pudimos cargar el instrumento" message="El servidor no respondió. Inténtalo de nuevo en unos segundos." />;

  if (status === 'loading' || !product) {
    return (
      <main className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8" aria-busy="true">
        <div className="skeleton aspect-square rounded-3xl" />
        <div className="space-y-4">
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-9 w-3/4" />
          <div className="skeleton h-8 w-40" />
          <div className="skeleton h-24 w-full" />
        </div>
      </main>
    );
  }

  const images = productImages(product);
  const categoryName = product.categoryName || categoryById[String(product.categoryId)]?.name;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: product.name, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success('Enlace copiado');
      }
    } catch {
      /* el usuario canceló */
    }
  };

  const startReservation = () => {
    if (!user) {
      toast('Inicia sesión para reservar');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    setModal('confirm');
  };

  const confirmReservation = async () => {
    setModal('sending');
    try {
      await createReservation({
        userId: user.userId,
        productId: product.id,
        startDate: format(startDate, 'yyyy-MM-dd'),
        endDate: format(endDate, 'yyyy-MM-dd'),
      });
      setModal('done');
    } catch (error) {
      if (error.status === 404 || error.status === 405) setModal('unavailable');
      else {
        setErrorMessage(error.message);
        setModal('error');
      }
    }
  };

  const waText = startDate && endDate
    ? `Hola, quiero reservar "${product.name}" del ${fmt(startDate)} al ${fmt(endDate)}.`
    : `Hola, quiero reservar "${product.name}".`;
  const waHref = whatsappLink(waText);

  return (
    <main className="mx-auto max-w-7xl px-4 pt-6 pb-16 sm:px-6 lg:px-8">
      <Link to="/" className="btn-ghost -ml-3 h-9 min-h-0 px-3">
        <ArrowLeft size={18} /> Volver al catálogo
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-2 lg:gap-14">
        <Gallery images={images} name={product.name} />

        <div className="lg:pt-2">
          {categoryName && <p className="text-sm font-medium text-ink-muted">{categoryName}</p>}
          <div className="mt-1 flex items-start justify-between gap-4">
            <h1 className="text-3xl font-bold tracking-tight lg:text-4xl">{product.name}</h1>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={share} className="icon-btn border border-line" aria-label="Compartir">
                <Share2 size={18} />
              </button>
              <FavoriteButton product={product} className="border border-line shadow-none" />
            </div>
          </div>

          {reviews?.length > 0 && (
            <a href="#opiniones" className="mt-3 inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink">
              <Stars value={avg} />
              <span className="tabular-nums">
                {avg.toFixed(1)} · {reviews.length} {reviews.length === 1 ? 'opinión' : 'opiniones'}
              </span>
            </a>
          )}

          <p className="mt-6">
            <span className="text-3xl font-bold tabular-nums text-primary-700">{formatPrice(product.price)}</span>
            <span className="text-ink-muted"> / día</span>
          </p>

          {product.description && <p className="mt-6 max-w-prose leading-relaxed text-ink-soft">{product.description}</p>}

          {features.length > 0 && (
            <div className="mt-8">
              <h2 className="text-sm font-semibold">Características</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {features.map((f) => (
                  <li key={f.id} className="inline-flex items-center gap-2 rounded-full bg-paper py-1.5 pr-4 pl-2 text-sm">
                    {base64ToSrc(f.icon) && <img src={base64ToSrc(f.icon)} alt="" className="size-6 object-contain" />}
                    {f.name}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Reserva */}
          <section className="mt-8 rounded-3xl border border-line p-5 sm:p-6" aria-labelledby="reserve-title">
            <h2 id="reserve-title" className="flex items-center gap-2 font-semibold">
              <CalendarDays size={18} className="text-primary-700" /> Elige las fechas de tu reserva
            </h2>
            <div className="mt-4">
              <DatePicker
                selectsRange
                startDate={startDate}
                endDate={endDate}
                onChange={setRange}
                minDate={new Date()}
                locale="es"
                dateFormat="dd/MM/yyyy"
                placeholderText="Fecha de inicio – fecha de fin"
                className="field h-12"
                isClearable
                clearButtonClassName="after:!bg-ink-muted"
                ariaLabelledBy="reserve-title"
              />
            </div>

            {days > 0 && (
              <dl className="mt-4 space-y-2 rounded-2xl bg-primary-50 p-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-soft">
                    {formatPrice(product.price)} × {days} {days === 1 ? 'día' : 'días'}
                  </dt>
                  <dd className="tabular-nums">{formatPrice(total)}</dd>
                </div>
                <div className="flex justify-between border-t border-primary-200 pt-2 text-base font-bold">
                  <dt>Total</dt>
                  <dd className="tabular-nums">{formatPrice(total)}</dd>
                </div>
              </dl>
            )}

            <button type="button" onClick={startReservation} disabled={!days} className="btn-primary mt-4 h-12 w-full text-base">
              {days ? 'Reservar ahora' : 'Selecciona las fechas para reservar'}
            </button>
          </section>
        </div>
      </div>

      {/* Opiniones */}
      <section id="opiniones" className="mt-16 scroll-mt-24 border-t border-line pt-10" aria-labelledby="reviews-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="reviews-title" className="text-2xl font-bold tracking-tight">
            Opiniones
          </h2>
          {reviews?.length > 0 && (
            <p className="flex items-center gap-2 text-sm text-ink-soft">
              <Stars value={avg} /> {avg.toFixed(1)} de 5
            </p>
          )}
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div>
            {reviews === null ? (
              <div className="space-y-3">
                <div className="skeleton h-24" />
                <div className="skeleton h-24" />
              </div>
            ) : reviews.length === 0 ? (
              <div className="rounded-2xl bg-paper px-6 py-10 text-center">
                <MessageSquareText size={32} className="mx-auto text-ink-muted" aria-hidden="true" />
                <p className="mt-3 font-medium">Todavía no hay opiniones</p>
                <p className="mt-1 text-sm text-ink-soft">Sé la primera persona en contar cómo le fue.</p>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {reviews.map((r) => (
                  <li key={r.id} className="py-5 first:pt-0">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold">{r.userName || 'Cliente'}</p>
                      <Stars value={r.rating} size={14} />
                    </div>
                    {r.description && <p className="mt-2 max-w-prose text-ink-soft">{r.description}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            {user ? (
              <ReviewForm productId={product.id} onCreated={loadReviews} />
            ) : (
              <div className="rounded-2xl border border-line p-5 text-sm text-ink-soft">
                <Link to="/login" state={{ from: location.pathname }} className="font-semibold text-primary-700 hover:underline">
                  Inicia sesión
                </Link>{' '}
                para dejar tu opinión.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Confirmación de reserva */}
      <Modal open={modal !== null} onClose={() => modal !== 'sending' && setModal(null)} title="Confirma tu reserva">
        {(modal === 'confirm' || modal === 'sending') && (
          <>
            <div className="flex gap-4 rounded-2xl bg-paper p-3">
              <img src={images[0] || PLACEHOLDER_IMG} alt="" className="size-20 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0">
                <p className="truncate font-semibold">{product.name}</p>
                {categoryName && <p className="text-sm text-ink-muted">{categoryName}</p>}
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-line p-3">
                <dt className="text-ink-muted">Desde</dt>
                <dd className="font-semibold">{fmt(startDate)}</dd>
              </div>
              <div className="rounded-xl border border-line p-3">
                <dt className="text-ink-muted">Hasta</dt>
                <dd className="font-semibold">{fmt(endDate)}</dd>
              </div>
              <div className="col-span-2 flex justify-between rounded-xl bg-primary-50 p-3 text-base">
                <dt className="font-semibold">
                  Total ({days} {days === 1 ? 'día' : 'días'})
                </dt>
                <dd className="font-bold tabular-nums">{formatPrice(total)}</dd>
              </div>
            </dl>
            <div className="mt-5 text-sm text-ink-soft">
              <p className="font-medium text-ink">Políticas de reserva</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Cancelación gratuita hasta 24 horas antes</li>
                <li>Se requiere documento de identidad al recibir</li>
                <li>Depósito de seguridad reembolsable</li>
              </ul>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setModal(null)} disabled={modal === 'sending'} className="btn-secondary">
                Cancelar
              </button>
              <button type="button" onClick={confirmReservation} disabled={modal === 'sending'} className="btn-primary">
                {modal === 'sending' && <LoaderCircle size={16} className="animate-spin" />}
                {modal === 'sending' ? 'Reservando…' : 'Confirmar reserva'}
              </button>
            </div>
          </>
        )}

        {modal === 'done' && (
          <div className="text-center">
            <p className="text-lg font-semibold">¡Tu reserva quedó registrada!</p>
            <p className="mt-2 text-ink-soft">
              {product.name}, del {fmt(startDate)} al {fmt(endDate)}. Total {formatPrice(total)}.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link to="/" className="btn-secondary">
                Seguir explorando
              </Link>
              <Link to="/perfil" className="btn-primary">
                Ver mis reservas
              </Link>
            </div>
          </div>
        )}

        {modal === 'unavailable' && (
          <div>
            <p className="font-semibold">Las reservas en línea aún no están habilitadas</p>
            <p className="mt-2 text-ink-soft">
              {waHref
                ? 'Escríbenos por WhatsApp con tus fechas y te confirmamos la disponibilidad.'
                : 'Contáctanos para confirmar la disponibilidad de tus fechas.'}
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setModal(null)} className="btn-secondary">
                Cerrar
              </button>
              {waHref && (
                <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn-primary">
                  Reservar por WhatsApp
                </a>
              )}
            </div>
          </div>
        )}

        {modal === 'error' && (
          <div>
            <p className="font-semibold">No pudimos crear la reserva</p>
            <p className="mt-2 text-ink-soft">{errorMessage}</p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setModal(null)} className="btn-secondary">
                Cerrar
              </button>
              <button type="button" onClick={confirmReservation} className="btn-primary">
                Intentar de nuevo
              </button>
            </div>
          </div>
        )}
      </Modal>
    </main>
  );
};

export default ProductDetail;
