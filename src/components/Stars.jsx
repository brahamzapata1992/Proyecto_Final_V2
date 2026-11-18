import { Star } from 'lucide-react';

/** Muestra una calificación de 0 a 5, o permite elegirla si recibe onChange. */
const Stars = ({ value = 0, size = 16, onChange, label }) => {
  const rounded = Math.round(value);

  if (!onChange) {
    return (
      <span className="inline-flex items-center gap-0.5" role="img" aria-label={label || `${value.toFixed(1)} de 5 estrellas`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            size={size}
            aria-hidden="true"
            className={n <= rounded ? 'fill-primary-500 text-primary-500' : 'fill-line text-line'}
          />
        ))}
      </span>
    );
  }

  return (
    <div className="flex gap-1" role="radiogroup" aria-label={label || 'Calificación'}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={rounded === n}
          aria-label={`${n} ${n === 1 ? 'estrella' : 'estrellas'}`}
          onClick={() => onChange(n)}
          className="rounded-md p-1 transition-transform hover:scale-110"
        >
          <Star size={size} className={n <= rounded ? 'fill-primary-500 text-primary-500' : 'fill-line text-line'} />
        </button>
      ))}
    </div>
  );
};

export default Stars;
