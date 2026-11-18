import { Link, useNavigate } from 'react-router';
import { Heart } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../context/AppContext';
import { PLACEHOLDER_IMG, formatPrice, productCover } from '../config/api';

export const FavoriteButton = ({ product, className = '' }) => {
  const { user, isFavorite, toggleFavorite } = useApp();
  const navigate = useNavigate();
  const active = isFavorite(product.id);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast('Inicia sesión para guardar favoritos');
      navigate('/login', { state: { from: `/producto/${product.id}` } });
      return;
    }
    try {
      const added = await toggleFavorite(product.id);
      toast.success(added ? 'Agregado a favoritos' : 'Quitado de favoritos');
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={active}
      aria-label={active ? `Quitar ${product.name} de favoritos` : `Agregar ${product.name} a favoritos`}
      className={`inline-flex size-10 items-center justify-center rounded-full bg-white/95 shadow-card transition-[color,transform] hover:scale-105 active:scale-95 ${
        active ? 'text-red-600' : 'text-ink-soft hover:text-red-600'
      } ${className}`}
    >
      <Heart size={18} fill={active ? 'currentColor' : 'none'} />
    </button>
  );
};

const ProductCard = ({ product }) => {
  const { categoryById } = useApp();
  const categoryName = product.categoryName || categoryById[String(product.categoryId)]?.name;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow duration-300 hover:shadow-pop">
      <div className="relative aspect-square overflow-hidden bg-paper">
        <img
          src={productCover(product)}
          alt=""
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.src = PLACEHOLDER_IMG;
          }}
          className="size-full object-cover transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
        />
        <FavoriteButton product={product} className="absolute top-3 right-3 z-10" />
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        {categoryName && <p className="text-xs font-medium text-ink-muted">{categoryName}</p>}
        <h3 className="line-clamp-2 font-semibold leading-snug">
          <Link to={`/producto/${product.id}`} className="after:absolute after:inset-0 focus-visible:outline-none group-has-[a:focus-visible]:underline">
            {product.name}
          </Link>
        </h3>
        <p className="mt-auto pt-2">
          <span className="text-lg font-bold tabular-nums text-primary-700">{formatPrice(product.price)}</span>
          <span className="text-sm text-ink-muted"> / día</span>
        </p>
      </div>
    </article>
  );
};

export default ProductCard;
