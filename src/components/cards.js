/** Renderizado de la grilla de productos y delegación de sus eventos. */

import { escapeHTML, formatPrice, useImageFallback } from '../utils.js';

const cardTemplate = ({ id, title, price, image }) => {
  const safeTitle = escapeHTML(title);

  return `
    <div class="col">
      <article class="card product-card">
        <img class="card-img-top product-card__image" src="${escapeHTML(image)}" alt="${safeTitle}" loading="lazy">
        <div class="card-body d-flex flex-column">
          <h3 class="product-card__title" title="${safeTitle}">${safeTitle}</h3>
          <p class="price fs-4 mb-3">${formatPrice(price)}</p>
          <button type="button" class="btn btn-brand mt-auto stretched-link" data-id="${escapeHTML(id)}"
                  aria-haspopup="dialog" aria-label="Ver detalle de ${safeTitle}">
            Ver detalle
          </button>
        </div>
      </article>
    </div>`;
};

export function renderCards(container, products) {
  container.innerHTML = products.map(cardTemplate).join('');
  container.querySelectorAll('img').forEach(useImageFallback);
}

/** Un único listener para todas las cards, incluso las que se rendericen después. */
export function initCards(container, onSelect) {
  container.addEventListener('click', (event) => {
    const button = event.target.closest('[data-id]');
    if (button) onSelect(button.dataset.id, button);
  });
}
