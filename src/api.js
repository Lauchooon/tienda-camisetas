/** Acceso a datos: API real + catálogo local complementario (que además actúa de fallback). */

const API_URL = 'https://web-api-products.runasp.net/api';
const LOCAL_CATALOG_URL = 'data/camisetas.json';
const TIMEOUT_MS = 8000;

export const CATEGORIES = [
  { id: 'clubes-argentinos', name: 'Clubes argentinos' },
  { id: 'selecciones', name: 'Selecciones' },
  { id: 'clubes-europeos', name: 'Clubes europeos' },
  { id: 'retro', name: 'Retro' },
  { id: 'entrenamiento', name: 'Entrenamiento' },
];

const FOOTBALL_PATTERN = /f[uú]tbol|selecci[oó]n|racing|boca|river|independiente/i;

// Reglas en orden de prioridad. Para sumar una categoría alcanza con agregar una línea.
const CATEGORY_RULES = [
  { categoryId: 'clubes-argentinos', pattern: /racing|boca|river|independiente/i },
  { categoryId: 'selecciones', pattern: /selecci[oó]n/i },
];
const DEFAULT_CATEGORY = 'entrenamiento';

async function fetchJSON(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`Error ${response.status} al consultar ${url}`);
  return response.json();
}

/** GET /api/Products */
const getProducts = () => fetchJSON(`${API_URL}/Products`);

/** GET /api/Categories */
const getCategories = () => fetchJSON(`${API_URL}/Categories`);

const getLocalProducts = () => fetchJSON(LOCAL_CATALOG_URL);

/** Unifica el formato de ambas fuentes para que los componentes no dependan del origen. */
const normalizeProduct = ({ id, title, description, image, price }, source, categoryId) => ({
  id: `${source}-${id}`, // el prefijo evita choques de id entre API y JSON local
  title: String(title).trim(),
  description: description?.trim() || 'Sin descripción disponible.',
  image,
  price: Number(price),
  categoryId,
});

const isValidProduct = ({ id, title, price } = {}) =>
  id != null && Boolean(title) && Number.isFinite(Number(price)) && Number(price) >= 0;

const categorize = (title) =>
  CATEGORY_RULES.find(({ pattern }) => pattern.test(title))?.categoryId ?? DEFAULT_CATEGORY;

/** Deja solo los productos de fútbol de la categoría "Sports" de la API. */
function mapApiProducts(products, categories) {
  const sportsId = categories.find(({ name }) => name?.toLowerCase() === 'sports')?.id;

  return products
    .filter(isValidProduct)
    .filter(({ categoryId }) => sportsId === undefined || categoryId === sportsId)
    .filter(({ title }) => FOOTBALL_PATTERN.test(title))
    .map((product) => normalizeProduct(product, 'api', categorize(product.title)));
}

const mapLocalProducts = (products) =>
  products.filter(isValidProduct).map((p) => normalizeProduct(p, 'local', p.categoryId));

const valueOr = (result, fallback) =>
  result.status === 'fulfilled' && Array.isArray(result.value) ? result.value : fallback;

/**
 * Devuelve el catálogo completo. Si una fuente falla, la app sigue con la otra.
 * @returns {Promise<{products: object[], categories: object[], apiAvailable: boolean}>}
 */
export async function getCatalog() {
  const [apiProducts, apiCategories, localProducts] = await Promise.allSettled([
    getProducts(),
    getCategories(),
    getLocalProducts(),
  ]);

  const apiAvailable = apiProducts.status === 'fulfilled' && Array.isArray(apiProducts.value);

  const products = [
    ...mapApiProducts(valueOr(apiProducts, []), valueOr(apiCategories, [])),
    ...mapLocalProducts(valueOr(localProducts, [])),
  ];

  if (products.length === 0) throw new Error('No se pudo cargar el catálogo.');

  // Solo se muestran categorías que tengan al menos un producto
  const categories = CATEGORIES.filter(({ id }) => products.some((p) => p.categoryId === id));

  return { products, categories, apiAvailable };
}
