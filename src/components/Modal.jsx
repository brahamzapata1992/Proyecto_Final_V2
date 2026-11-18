import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Modal sobre <dialog> nativo: atrapa el foco, cierra con Esc y bloquea el scroll del fondo.
 */
const Modal = ({ open, onClose, title, children, size = 'md', hideTitle = false }) => {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      document.documentElement.style.overflow = 'hidden';
    } else if (!open && dialog.open) {
      dialog.close();
    }
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  const widths = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl' };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-label={title}
      className={`m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-3xl bg-white p-0 text-ink shadow-pop backdrop:bg-ink/50 backdrop:backdrop-blur-[2px] sm:m-auto sm:rounded-3xl ${widths[size]} open:motion-safe:animate-[modal-in_300ms_var(--ease-out-expo)]`}
    >
      {open && (
        <div className="relative p-6 sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <h2 className={hideTitle ? 'sr-only' : 'text-xl font-bold tracking-tight'}>{title}</h2>
            <button type="button" onClick={onClose} className="icon-btn -mt-2 -mr-2 ml-auto" aria-label="Cerrar">
              <X size={20} />
            </button>
          </div>
          {children}
        </div>
      )}
      <style>{`@keyframes modal-in { from { opacity: 0; transform: translateY(16px) scale(.98); } }`}</style>
    </dialog>
  );
};

export default Modal;
