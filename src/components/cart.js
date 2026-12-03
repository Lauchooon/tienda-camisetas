/** Carrito: offcanvas, badge y acciones. El estado vive en storage.js; acá solo se dibuja. */

import {
  changeQuantity, clearCart, getCart, getCartTotal, getSubtotal, getTotalUnits, removeFromCart,
} from '../storage.js';
import { escapeHTML, formatPrice, showToast, useImageFallback } from '../utils.js';

const actionButton = ({ action, id, label, icon, style, disabled = false }) => `
  <button type="button" class="btn btn-sm ${style}" data-action="${action}" data-id="${id}"
          aria-label="${label}" ${disabled ? 'disabled' : ''}>
    <i class="bi ${icon}" aria-hidden="true"></i>
  </button>`;

const itemTemplate = (item) => {
  const id = escapeHTML(item.id);
  const title = escapeHTML(item.title);

  return `
    <li class="cart-item">
      <img class="cart-item__image" src="${escapeHTML(item.image)}" alt="${title}">
      <div>
        <h3 class="cart-item__title">${title}</h3>
        <div class="cart-item__controls">
          ${actionButton({ action: 'decrease', id, label: `Quitar una unidad de ${title}`, icon: 'bi-dash-lg', style: 'btn-brand', disabled: item.quantity === 1 })}
          <span class="cart-item__quantity"><span class="visually-hidden">Cantidad: </span>${item.quantity}</span>
          ${actionButton({ action: 'increase', id, label: `Agregar una unidad de ${title}`, icon: 'bi-plus-lg', style: 'btn-brand' })}
          ${actionButton({ action: 'remove', id, label: `Eliminar ${title} del carrito`, icon: 'bi-trash', style: 'btn-danger ms-auto' })}
        </div>
        <p class="fw-bold mb-0 mt-2">Subtotal: ${formatPrice(getSubtotal(item))}</p>
      </div>
    </li>`;
};

// Cada acción persiste en localStorage. Sumar una nueva solo requiere agregarla acá.
const ACTIONS = {
  decrease: (id) => changeQuantity(id, -1),
  increase: (id) => changeQuantity(id, 1),
  remove: (id) => removeFromCart(id),
};

export function initCart() {
  const panel = document.getElementById('carrito');
  const list = document.getElementById('carrito-items');
  const emptyState = document.getElementById('carrito-vacio');
  const total = document.getElementById('carrito-total');
  const badge = document.getElementById('carrito-badge');
  const openButton = document.getElementById('btn-carrito');
  const checkoutButton = document.getElementById('btn-finalizar');
  const clearButton = document.getElementById('btn-vaciar');
  const closeButton = panel.querySelector('.btn-close');

  function render(cart = getCart()) {
    const units = getTotalUnits(cart);
    const isEmpty = cart.length === 0;

    list.innerHTML = cart.map(itemTemplate).join('');
    list.querySelectorAll('img').forEach(useImageFallback);
    emptyState.classList.toggle('d-none', !isEmpty);
    total.textContent = formatPrice(getCartTotal(cart));
    checkoutButton.disabled = isEmpty;
    clearButton.disabled = isEmpty;

    badge.textContent = units;
    badge.classList.toggle('d-none', units === 0);
    openButton.setAttribute('aria-label', `Abrir carrito, ${units} ${units === 1 ? 'unidad' : 'unidades'}`);
  }

  /** Al redibujar la lista se pierde el foco: se restaura para quien navega con teclado. */
  function restoreFocus(id, action, index) {
    const buttons = [...list.querySelectorAll('button')];
    const sameItem = buttons.filter((button) => button.dataset.id === id);
    const target =
      sameItem.find((button) => button.dataset.action === action && !button.disabled) ??
      sameItem.find((button) => button.dataset.action === 'increase') ??
      list.children[Math.min(index, list.children.length - 1)]?.querySelector('button:not(:disabled)') ??
      closeButton;
    target.focus();
  }

  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;

    const { action, id } = button.dataset;
    const index = [...list.children].indexOf(button.closest('li'));
    render(ACTIONS[action](id));
    restoreFocus(id, action, index);
  });

  clearButton.addEventListener('click', () => {
    render(clearCart());
    closeButton.focus();
    showToast('Se vació el carrito', 'info');
  });

  checkoutButton.addEventListener('click', () => {
    const amount = formatPrice(getCartTotal());
    render(clearCart());

    // El mensaje se abre con el panel ya cerrado para que no compitan por el foco
    panel.addEventListener('hidden.bs.offcanvas', () => {
      window.Swal.fire({
        icon: 'success',
        title: '¡Compra finalizada!',
        text: `Total abonado: ${amount}. ¡Gracias por elegir La 10!`,
        confirmButtonText: 'Seguir comprando',
        confirmButtonColor: '#146C43',
      });
    }, { once: true });
    window.bootstrap.Offcanvas.getOrCreateInstance(panel).hide();
  });

  // Mantiene sincronizadas varias pestañas abiertas
  window.addEventListener('storage', () => render());

  render();
  return { render };
}
