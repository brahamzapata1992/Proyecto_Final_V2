// URL del backend. Se configura con VITE_API_URL (archivo .env en local,
// Settings → Environment Variables en Vercel). Sin "/" al final.
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8081').replace(/\/+$/, '');

// Número de WhatsApp en formato internacional sin "+" (ej. 573001234567). Opcional.
export const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '');

export const PLACEHOLDER_IMG = '/placeholder.svg';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// El backend responde a veces JSON y a veces texto plano ("User already exist").
const readBody = async (res) => {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

const messageFrom = (body, fallback) => {
  if (typeof body === 'string' && body.length < 200) return body;
  return body?.message || fallback;
};

/**
 * fetch con la URL base, el token y manejo de errores uniforme.
 * Devuelve { data, headers } o lanza ApiError.
 */
export async function apiRequest(path, { method = 'GET', body, token, headers = {} } = {}) {
  const isForm = body instanceof FormData;
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body && !isForm ? JSON.stringify(body) : body,
    });
  } catch {
    throw new ApiError('No pudimos conectar con el servidor. Revisa tu conexión e intenta de nuevo.', 0);
  }
  const data = await readBody(res);
  if (res.status === 413) {
    throw new ApiError('Los archivos son demasiado pesados para el servidor. Usa imágenes más livianas.', 413);
  }
  if (!res.ok) {
    throw new ApiError(messageFrom(data, `El servidor respondió con un error (${res.status}).`), res.status);
  }
  return { data, headers: res.headers };
}

// Las imágenes llegan como byte[] serializado en base64.
export const base64ToSrc = (base64) => {
  if (!base64 || typeof base64 !== 'string') return null;
  if (base64.startsWith('data:')) return base64;
  if (base64.startsWith('PHN2') || base64.startsWith('PD94')) return `data:image/svg+xml;base64,${base64}`;
  if (base64.startsWith('iVBOR')) return `data:image/png;base64,${base64}`;
  if (base64.startsWith('UklGR')) return `data:image/webp;base64,${base64}`;
  if (base64.startsWith('R0lGO')) return `data:image/gif;base64,${base64}`;
  return `data:image/jpeg;base64,${base64}`;
};

export const productImages = (product) =>
  (product?.images || []).map((img) => base64ToSrc(img?.imageData)).filter(Boolean);

export const productCover = (product) => productImages(product)[0] || PLACEHOLDER_IMG;

export const formatPrice = (value) =>
  `$${new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(Number(value) || 0)}`;

export const whatsappLink = (text) =>
  WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}` : null;
