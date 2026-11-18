import { MessageCircle } from 'lucide-react';
import { whatsappLink } from '../config/api';

// Solo aparece si VITE_WHATSAPP_NUMBER está configurado.
const WhatsAppButton = () => {
  const href = whatsappLink('Hola, quiero información sobre el alquiler de un instrumento.');
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 inline-flex size-14 items-center justify-center rounded-full bg-[#1f9e55] text-white shadow-pop transition-[transform,background-color] hover:scale-105 hover:bg-[#188a49] active:scale-95 sm:right-6 sm:bottom-6"
    >
      <MessageCircle size={26} aria-hidden="true" />
    </a>
  );
};

export default WhatsAppButton;
