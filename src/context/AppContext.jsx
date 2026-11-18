import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../config/api';

const AppContext = createContext(null);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp debe usarse dentro de AppProvider');
  return context;
};

const readStorage = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeStorage = (key, value) => {
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* almacenamiento no disponible (modo privado) */
  }
};

const getCatalog = () => Promise.all([apiRequest('/api/admin/products'), apiRequest('/api/admin/list')]);

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(() => readStorage('mr.user'));
  const [token, setToken] = useState(() => readStorage('mr.token'));
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [catalogStatus, setCatalogStatus] = useState('loading'); // loading | ready | error
  const [favorites, setFavorites] = useState([]);

  const isAdmin = user?.role === 'ADMIN';

  // ===== Catálogo =====
  const fetchProducts = useCallback(async () => {
    const { data } = await apiRequest('/api/admin/products');
    setProducts(Array.isArray(data) ? data : []);
  }, []);

  const fetchCategories = useCallback(async () => {
    const { data } = await apiRequest('/api/admin/list');
    setCategories(Array.isArray(data) ? data : []);
  }, []);

  const applyCatalog = useCallback((promise) => {
    promise.then(
      ([p, c]) => {
        setProducts(Array.isArray(p.data) ? p.data : []);
        setCategories(Array.isArray(c.data) ? c.data : []);
        setCatalogStatus('ready');
      },
      () => setCatalogStatus('error'),
    );
  }, []);

  // Reintento manual desde la UI
  const loadCatalog = () => {
    setCatalogStatus('loading');
    applyCatalog(getCatalog());
  };

  const fetchProductById = useCallback(async (id) => {
    const { data } = await apiRequest(`/api/admin/products/${id}`);
    return data;
  }, []);

  const fetchProductFeatures = useCallback(async (id) => {
    const { data } = await apiRequest(`/api/admin/products/${id}/features`);
    return Array.isArray(data) ? data : [];
  }, []);

  // ===== Reseñas =====
  const fetchReviews = useCallback(async (productId) => {
    const { data } = await apiRequest(`/api/customer/review/listar/${productId}`);
    return Array.isArray(data) ? data : [];
  }, []);

  const createReview = useCallback(
    async (productId, { rating, description }) => {
      const { data } = await apiRequest(
        `/api/customer/review/create?userId=${user.userId}&productId=${productId}`,
        { method: 'POST', body: { rating, description }, token },
      );
      return data;
    },
    [user, token],
  );

  // ===== Sesión =====
  // El backend devuelve los datos del usuario en el cuerpo y el JWT en el header Authorization.
  const login = async (email, password) => {
    const { data, headers } = await apiRequest('/users/authenticate', {
      method: 'POST',
      body: { username: email, password },
    });
    const jwt = (headers.get('Authorization') || '').replace(/^Bearer\s*/i, '') || null;
    const userData = {
      userId: data.userId,
      email: data.email,
      name: data.name,
      lastName: data.lastName,
      role: String(data.role || 'CUSTOMER').toUpperCase(),
    };
    setUser(userData);
    setToken(jwt);
    writeStorage('mr.user', userData);
    writeStorage('mr.token', jwt);
    return userData;
  };

  const register = async ({ name, lastName, email, password }) => {
    try {
      await apiRequest('/users/sign-up', { method: 'POST', body: { name, lastName, email, password } });
    } catch (error) {
      if (error.status === 406) error.message = 'Ya existe una cuenta con ese correo. Inicia sesión o usa otro correo.';
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setFavorites([]);
    writeStorage('mr.user', null);
    writeStorage('mr.token', null);
  };

  // ===== Favoritos =====
  const isFavorite = (productId) => favorites.includes(productId);

  const toggleFavorite = async (productId) => {
    const wasFavorite = favorites.includes(productId);
    setFavorites((prev) => (wasFavorite ? prev.filter((id) => id !== productId) : [...prev, productId]));
    try {
      await apiRequest(`/api/favorites/${user.userId}/${productId}`, {
        method: wasFavorite ? 'DELETE' : 'POST',
        token,
      });
      return !wasFavorite;
    } catch (error) {
      setFavorites((prev) => (wasFavorite ? [...prev, productId] : prev.filter((id) => id !== productId)));
      throw error;
    }
  };

  // ===== Reservas =====
  // El backend todavía no expone endpoints de reservas; si responde 404 se informa en la UI.
  const createReservation = async (payload) => {
    const { data } = await apiRequest('/api/customer/reservation/create', { method: 'POST', body: payload, token });
    return data;
  };

  const fetchReservationHistory = useCallback(async () => {
    if (!user?.userId) return [];
    try {
      const { data } = await apiRequest(`/api/customer/reservation/history/${user.userId}`, { token });
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }, [user, token]);

  // ===== Administración =====
  const fetchUsers = useCallback(async () => {
    const { data } = await apiRequest('/users/list', { token });
    return Array.isArray(data) ? data : [];
  }, [token]);

  const changeUserRole = (email, newRole) =>
    apiRequest(`/users/change-role/${encodeURIComponent(email)}/${newRole}`, { method: 'PUT', token });

  const createCategory = async (formData) => {
    await apiRequest('/api/admin/category', { method: 'POST', body: formData, token });
    await fetchCategories();
  };

  const deleteCategory = async (id) => {
    await apiRequest(`/api/admin/${id}`, { method: 'DELETE', token });
    await fetchCategories();
  };

  const createProduct = async (formData) => {
    await apiRequest('/api/admin/products', { method: 'POST', body: formData, token });
    await fetchProducts();
  };

  const updateProduct = async (id, formData) => {
    await apiRequest(`/api/admin/products/${id}`, { method: 'PUT', body: formData, token });
    await fetchProducts();
  };

  const deleteProduct = async (id) => {
    await apiRequest(`/api/admin/products/${id}`, { method: 'DELETE', token });
    await fetchProducts();
  };

  useEffect(() => {
    applyCatalog(getCatalog());
  }, [applyCatalog]);

  const userId = user?.userId;
  useEffect(() => {
    if (!userId) return;
    apiRequest(`/api/favorites/${userId}`)
      .then(({ data }) => setFavorites(Array.isArray(data) ? data.map((fav) => fav.productId) : []))
      .catch(() => setFavorites([]));
  }, [userId]);

  const categoryById = useMemo(
    () => Object.fromEntries(categories.map((c) => [String(c.id), c])),
    [categories],
  );

  const value = {
    user,
    token,
    isAdmin,
    products,
    categories,
    categoryById,
    catalogStatus,
    favorites,
    loadCatalog,
    login,
    register,
    logout,
    fetchProductById,
    fetchProductFeatures,
    fetchReviews,
    createReview,
    isFavorite,
    toggleFavorite,
    createReservation,
    fetchReservationHistory,
    fetchUsers,
    changeUserRole,
    createCategory,
    deleteCategory,
    createProduct,
    updateProduct,
    deleteProduct,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
