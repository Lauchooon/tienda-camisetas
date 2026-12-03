/** Punto de entrada: carga el catálogo y conecta los componentes. */

import { getCatalog } from './api.js';
import { addToCart } from './storage.js';
import { escapeHTML, showToast } from './utils.js';
import { initCards, renderCards } from './components/cards.js';
import { initProductModal } from './components/modal.js';
import { initCart } from './components/cart.js';
import { initCheckoutForm } from './components/checkoutForm.js';

const elements = {
  grid: document.getElementById('grilla-productos'),
  loading: document.getElementById('cargando'),
  status: document.getElementById('estado-catalogo'),
  categories: document.getElementById('categorias'),
  searchForm: document.getElementById('form-buscador'),
  searchInput: document.getElementById('buscador'),
};

const state = { products: [], category: 'all', query: '', apiAvailable: true };

/** Minúsculas y sin acentos: "paises" encuentra "Países". */
const normalize = (text) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

const filterProducts = ({ products, category, query }) => {
  const term = normalize(query.trim());
  return products.filter(
    (product) =>
      (category === 'all' || product.categoryId === category) &&
      normalize(product.title).includes(term),
  );
};

function updateCatalog() {
  const visible = filterProducts(state);
  renderCards(elements.grid, visible);

  const count = visible.length === 1 ? '1 producto' : `${visible.length} productos`;
  const message = visible.length ? count : 'No encontramos productos con esa búsqueda.';
  elements.status.textContent = state.apiAvailable
    ? message
    : `${message} La API no responde: se muestra el catálogo local.`;
}

function renderCategories(categories) {
  const buttons = categories.map(
    ({ id, name }) => `
      <li><button type="button" class="category-pill" data-category="${escapeHTML(id)}" aria-pressed="false">
        ${escapeHTML(name)}
      </button></li>`,
  );
  elements.categories.insertAdjacentHTML('beforeend', buttons.join(''));
}

function selectCategory(selected) {
  state.category = selected.dataset.category;
  elements.categories
    .querySelectorAll('[data-category]')
    .forEach((button) => button.setAttribute('aria-pressed', String(button === selected)));
  updateCatalog();
}

function handleAddToCart(product, cart) {
  try {
    cart.render(addToCart(product));
    showToast('Producto agregado al carrito');
  } catch {
    showToast('No se pudo guardar el carrito', 'error');
  }
}

function initEvents() {
  const cart = initCart();
  const productModal = initProductModal({ onAdd: (product) => handleAddToCart(product, cart) });

  initCards(elements.grid, (id, trigger) => {
    const product = state.products.find((item) => item.id === id);
    if (product) productModal.open(product, trigger);
  });

  elements.categories.addEventListener('click', (event) => {
    const button = event.target.closest('[data-category]');
    if (button) selectCategory(button);
  });

  elements.searchInput.addEventListener('input', ({ target }) => {
    state.query = target.value;
    updateCatalog();
  });

  elements.searchForm.addEventListener('submit', (event) => event.preventDefault());
}

async function init() {
  initEvents();
  initCheckoutForm();

  try {
    const { products, categories, apiAvailable } = await getCatalog();
    Object.assign(state, { products, apiAvailable });
    renderCategories(categories);
    updateCatalog(); // respeta lo que se haya escrito mientras cargaba
  } catch {
    elements.status.textContent = 'No pudimos cargar los productos. Recargá la página para reintentar.';
  } finally {
    elements.loading.classList.add('d-none');
  }
}

init();
