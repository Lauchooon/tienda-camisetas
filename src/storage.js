/** Única puerta de acceso a localStorage. No toca el DOM. */

const CART_KEY = 'la10:carrito';

const isValidItem = (item) =>
  typeof item?.id === 'string' &&
  Number.isFinite(item.price) &&
  Number.isInteger(item.quantity) &&
  item.quantity >= 1;

/** Lectura. Ante datos corruptos o storage bloqueado devuelve un carrito vacío. */
export function getCart() {
  try {
    const data = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(data) ? data.filter(isValidItem) : [];
  } catch {
    return [];
  }
}

/** Limpieza: elimina la clave por completo. */
export function clearCart() {
  localStorage.removeItem(CART_KEY);
  return [];
}

/** Escritura. Un carrito vacío no deja datos guardados. */
function saveCart(cart) {
  if (cart.length === 0) return clearCart();
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  return cart;
}

/** Agrega un producto; si ya existe, suma 1 a la cantidad. */
export function addToCart({ id, title, price, image }) {
  const cart = getCart();
  const exists = cart.some((item) => item.id === id);

  return saveCart(
    exists
      ? cart.map((item) => (item.id === id ? { ...item, quantity: item.quantity + 1 } : item))
      : [...cart, { id, title, price, image, quantity: 1 }],
  );
}

/** Actualización: suma `delta` (+1 o -1). La cantidad nunca baja de 1. */
export function changeQuantity(id, delta) {
  return saveCart(
    getCart().map((item) =>
      item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item,
    ),
  );
}

export const removeFromCart = (id) => saveCart(getCart().filter((item) => item.id !== id));

/** Subtotal en centavos para evitar errores de coma flotante. */
const toCents = ({ price, quantity }) => Math.round(price * 100) * quantity;

export const getSubtotal = (item) => toCents(item) / 100;

export const getCartTotal = (cart = getCart()) =>
  cart.reduce((total, item) => total + toCents(item), 0) / 100;

/** Total de unidades (no de productos distintos): es lo que muestra el badge. */
export const getTotalUnits = (cart = getCart()) =>
  cart.reduce((total, { quantity }) => total + quantity, 0);
